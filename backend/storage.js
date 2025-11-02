import fs from 'fs/promises';
import path from 'path';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Storage Service - Abstracts storage operations for both local and cloud storage
 * Supports:
 * - Local filesystem (development)
 * - Cloudflare R2 (production)
 */
class StorageService {
  constructor() {
    this.storageType = process.env.STORAGE_TYPE || 'filesystem';
    this.localStoragePath = path.join(__dirname, 'stories');
    
    // Initialize based on storage type
    if (this.storageType === 'cloudflare-r2') {
      this.initializeR2();
    } else {
      this.initializeFilesystem();
    }
  }

  /**
   * Initialize local filesystem storage
   */
  async initializeFilesystem() {
    try {
      await fs.mkdir(this.localStoragePath, { recursive: true });
      console.log('✓ Filesystem storage initialized');
    } catch (error) {
      console.error('Failed to initialize filesystem storage:', error);
      throw error;
    }
  }

  /**
   * Initialize Cloudflare R2 storage
   */
  initializeR2() {
    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    this.bucketName = process.env.R2_BUCKET_NAME || 'storyflow-stories';

    if (!accountId || !accessKeyId || !secretAccessKey) {
      throw new Error('Missing Cloudflare R2 credentials in environment variables');
    }

    // Cloudflare R2 endpoint
    const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: endpoint,
      credentials: {
        accessKeyId: accessKeyId,
        secretAccessKey: secretAccessKey,
      },
    });

    console.log('✓ Cloudflare R2 storage initialized');
  }

  /**
   * Store compressed story content
   * @param {string} flowId - Unique identifier for the story
   * @param {Buffer} compressedContent - Gzip compressed story content
   * @returns {Promise<string>} - Storage path or URL
   */
  async storeStory(flowId, compressedContent) {
    if (this.storageType === 'cloudflare-r2') {
      return await this.storeToR2(flowId, compressedContent);
    } else {
      return await this.storeToFilesystem(flowId, compressedContent);
    }
  }

  /**
   * Retrieve compressed story content
   * @param {string} flowId - Unique identifier for the story
   * @returns {Promise<Buffer>} - Compressed story content
   */
  async retrieveStory(flowId) {
    if (this.storageType === 'cloudflare-r2') {
      return await this.retrieveFromR2(flowId);
    } else {
      return await this.retrieveFromFilesystem(flowId);
    }
  }

  /**
   * Delete story content
   * @param {string} flowId - Unique identifier for the story
   * @returns {Promise<void>}
   */
  async deleteStory(flowId) {
    if (this.storageType === 'cloudflare-r2') {
      return await this.deleteFromR2(flowId);
    } else {
      return await this.deleteFromFilesystem(flowId);
    }
  }

  // ==================== FILESYSTEM OPERATIONS ====================

  /**
   * Store to local filesystem
   */
  async storeToFilesystem(flowId, compressedContent) {
    const filePath = path.join(this.localStoragePath, `${flowId}.gz`);
    // Ensure directory exists (in case initialization hasn't finished)
    try {
      await fs.mkdir(this.localStoragePath, { recursive: true });
    } catch (e) {
      // ignore mkdir errors if directory already exists or cannot be created
    }
    await fs.writeFile(filePath, compressedContent);
    return filePath;
  }

  /**
   * Retrieve from local filesystem
   */
  async retrieveFromFilesystem(flowId) {
    const filePath = path.join(this.localStoragePath, `${flowId}.gz`);
    return await fs.readFile(filePath);
  }

  /**
   * Delete from local filesystem
   */
  async deleteFromFilesystem(flowId) {
    const filePath = path.join(this.localStoragePath, `${flowId}.gz`);
    await fs.unlink(filePath);
  }

  // ==================== CLOUDFLARE R2 OPERATIONS ====================

  /**
   * Store to Cloudflare R2
   */
  async storeToR2(flowId, compressedContent) {
    const key = `stories/${flowId}.gz`;
    
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: compressedContent,
      ContentType: 'application/gzip',
      ContentEncoding: 'gzip',
      Metadata: {
        flowId: flowId,
        uploadedAt: new Date().toISOString(),
      },
    });

    await this.s3Client.send(command);
    
    // Return public URL if configured
    const publicUrl = process.env.R2_PUBLIC_URL;
    if (publicUrl) {
      return `${publicUrl}/${key}`;
    }
    
    return key;
  }

  /**
   * Retrieve from Cloudflare R2
   */
  async retrieveFromR2(flowId) {
    const key = `stories/${flowId}.gz`;
    
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    const response = await this.s3Client.send(command);
    
    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    
    return Buffer.concat(chunks);
  }

  /**
   * Delete from Cloudflare R2
   */
  async deleteFromR2(flowId) {
    const { DeleteObjectCommand } = require('@aws-sdk/client-s3');
    const key = `stories/${flowId}.gz`;
    
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  /**
   * Get storage info for debugging
   */
  getStorageInfo() {
    return {
      type: this.storageType,
      location: this.storageType === 'filesystem' 
        ? this.localStoragePath 
        : `R2 Bucket: ${this.bucketName}`,
    };
  }
}

export default StorageService;
