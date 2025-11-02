#!/usr/bin/env node

require('dotenv').config();
const DatabaseService = require('./database');
const StorageService = require('./storage');

async function test() {
  console.log('\n========================================');
  console.log('StoryFlow Setup Verification');
  console.log('========================================\n');

  // Test Database
  console.log('✓ Testing Database Service...');
  const dbService = new DatabaseService();
  const stats = await dbService.getStats();
  console.log(`  Database Type: ${stats.dbType}`);
  console.log(`  Total Stories: ${stats.totalStories}`);
  
  // Test Storage
  console.log('\n✓ Testing Storage Service...');
  const storageService = new StorageService();
  const storageInfo = storageService.getStorageInfo();
  console.log(`  Storage Type: ${storageInfo.type}`);
  console.log(`  Location: ${storageInfo.location}`);
  
  // Test compression
  console.log('\n✓ Testing Compression...');
  const testContent = 'Test story content';
  const pako = require('pako');
  const compressed = pako.gzip(testContent);
  console.log(`  Original size: ${testContent.length} bytes`);
  console.log(`  Compressed size: ${compressed.length} bytes`);
  console.log(`  Compression ratio: ${((compressed.length / testContent.length) * 100).toFixed(1)}%`);
  
  console.log('\n========================================');
  console.log('✅ All services initialized successfully!');
  console.log('========================================\n');
  
  console.log('Configuration:');
  console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  Database: ${process.env.DB_TYPE || 'sqlite'}`);
  console.log(`  Storage: ${process.env.STORAGE_TYPE || 'filesystem'}`);
  console.log('\nReady for local development! 🚀\n');
  
  dbService.close();
  process.exit(0);
}

test().catch(error => {
  console.error('\n❌ Setup verification failed:');
  console.error(error.message);
  console.error('\nPlease check your configuration and try again.\n');
  process.exit(1);
});
