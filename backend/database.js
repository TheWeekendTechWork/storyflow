import Database from 'better-sqlite3';
import { createClient } from '@supabase/supabase-js';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Database Service - Abstracts database operations for both SQLite and Supabase
 * Supports:
 * - SQLite (local development)
 * - Supabase PostgreSQL (production)
 */
class DatabaseService {
  constructor() {
    this.dbType = process.env.DB_TYPE || 'sqlite';
    
    if (this.dbType === 'supabase') {
      this.initializeSupabase();
    } else {
      this.initializeSQLite();
    }
  }

  /**
   * Initialize SQLite database
   * Note: Schema is now managed by schema.sql file
   */
  initializeSQLite() {
    const dbPath = path.join(__dirname, 'storyflow.db');
    this.db = new Database(dbPath);
    
    // Verify database connection
    try {
      const result = this.db.prepare('SELECT COUNT(*) as count FROM sqlite_master WHERE type = ?').get('table');
      console.log(`✓ SQLite database initialized (${result.count} tables)`);
    } catch (error) {
      console.error('✗ SQLite database connection failed:', error.message);
      throw error;
    }
  }

  /**
   * Initialize Supabase connection
   */
  initializeSupabase() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase credentials in environment variables');
    }
    
    this.supabase = createClient(supabaseUrl, supabaseKey);
    console.log('✓ Supabase database initialized');
  }

  /**
   * Insert story metadata
   * @param {Object} metadata - Story metadata
   * @returns {Promise<Object>} - Inserted record with id
   */
  async insertMetadata(metadata) {
    const { username, created_by, title, totalWords, flowId, user_id } = metadata;
    const author = created_by || username; // Support both field names
    
    if (this.dbType === 'supabase') {
      const { data, error} = await this.supabase
        .from('flow_metadata')
        .insert([{
          created_by: author,
          user_id,
          title,
          total_words: totalWords,
          flow_id: flowId,
          is_published: 0,
        }])
        .select();
      
      if (error) throw error;
      return data[0];
    } else {
      // For sqlite: if a row with the same flow_id already exists, return it instead of inserting a duplicate.
      const getStmt = this.db.prepare('SELECT * FROM flow_metadata WHERE flow_id = ?');
      const existing = getStmt.get(flowId);
      if (existing) {
        // Optionally update fields if provided
        const updates = [];
        const values = [];
        if (title) {
          updates.push('title = ?');
          values.push(title);
        }
        if (typeof totalWords !== 'undefined') {
          updates.push('total_words = ?');
          values.push(totalWords);
        }
        if (author) {
          updates.push('created_by = ?');
          values.push(author);
        }
        if (user_id) {
          updates.push('user_id = ?');
          values.push(user_id);
        }

        if (updates.length > 0) {
          const stmt = this.db.prepare(`UPDATE flow_metadata SET ${updates.join(', ')}, last_edit_date = CURRENT_TIMESTAMP WHERE flow_id = ?`);
          stmt.run(...values, flowId);
        }

        return existing;
      }

      const stmt = this.db.prepare(`
        INSERT INTO flow_metadata (created_by, user_id, title, total_words, flow_id)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      const result = stmt.run(author, user_id || null, title, totalWords, flowId);
      return {
        id: result.lastInsertRowid,
        created_by: author,
        user_id,
        title,
        total_words: totalWords,
        flow_id: flowId,
      };
    }
  }

  /**
   * Get story metadata by flow_id
   * @param {string} flowId - Unique story identifier
   * @returns {Promise<Object|null>} - Story metadata or null
   */
  async getMetadata(flowId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('flow_metadata')
        .select('*')
        .eq('flow_id', flowId)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      
      return data;
    } else {
      const stmt = this.db.prepare('SELECT * FROM flow_metadata WHERE flow_id = ?');
      return stmt.get(flowId);
    }
  }

  /**
   * Get all stories by username
   * @param {string} username - Username
   * @param {number} limit - Max results
   * @param {number} offset - Pagination offset
   * @returns {Promise<Array>} - Array of story metadata
   */
  async getStoriesByUsername(username, limit = 50, offset = 0) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('flow_metadata')
        .select('*')
        .eq('username', username)
        .order('created_date', { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT * FROM flow_metadata 
        WHERE username = ? 
        ORDER BY created_date DESC 
        LIMIT ? OFFSET ?
      `);
      
      return stmt.all(username, limit, offset);
    }
  }

  /**
   * Get recent stories (public feed)
   * @param {number} limit - Max results
   * @param {number} offset - Pagination offset
   * @returns {Promise<Array>} - Array of story metadata
   */
  async getRecentStories(limit = 50, offset = 0) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('flow_metadata')
        .select('*')
        .eq('is_published', 1)
        .order('created_date', { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT * FROM flow_metadata 
        WHERE is_published = 1 
        ORDER BY created_date DESC 
        LIMIT ? OFFSET ?
      `);
      
      return stmt.all(limit, offset);
    }
  }

  /**
   * Update story metadata
   * @param {string} flowId - Unique story identifier
   * @param {Object} updates - Fields to update
   * @returns {Promise<boolean>} - Success status
   */
  async updateMetadata(flowId, updates) {
    if (this.dbType === 'supabase') {
      const { error } = await this.supabase
        .from('flow_metadata')
        .update({
          ...updates,
          last_edit_date: new Date().toISOString(),
        })
        .eq('flow_id', flowId);
      
      if (error) throw error;
      return true;
    } else {
      const fields = Object.keys(updates);
      const values = Object.values(updates);
      const setClause = fields.map(f => `${f} = ?`).join(', ');
      
      const stmt = this.db.prepare(`
        UPDATE flow_metadata 
        SET ${setClause}, last_edit_date = CURRENT_TIMESTAMP 
        WHERE flow_id = ?
      `);
      
      stmt.run(...values, flowId);
      return true;
    }
  }

  /**
   * Delete story metadata
   * @param {string} flowId - Unique story identifier
   * @returns {Promise<boolean>} - Success status
   */
  async deleteMetadata(flowId) {
    if (this.dbType === 'supabase') {
      const { error } = await this.supabase
        .from('flow_metadata')
        .delete()
        .eq('flow_id', flowId);
      
      if (error) throw error;
      return true;
    } else {
      const stmt = this.db.prepare('DELETE FROM flow_metadata WHERE flow_id = ?');
      stmt.run(flowId);
      return true;
    }
  }

  /**
   * Get stories by status
   * @param {string} status - Story status ('in_progress', 'completed', 'canceled', 'defunct')
   * @param {number} limit - Maximum number of results
   * @returns {Promise<Array>} - Array of story status records
   */
  async getStoriesByStatus(status = 'in_progress', limit = 20, offset = 0) {
    if (this.dbType === 'supabase') {
      const { data, error} = await this.supabase
        .from('story_status')
        .select('*')
        .eq('status', status)
        .order('last_updated_timestamp', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT * FROM story_status
        WHERE status = ?
        ORDER BY last_updated_timestamp DESC
        LIMIT ? OFFSET ?
      `);
      return stmt.all(status, limit, offset);
    }
  }

  /**
   * Get count of stories by status
   * @param {string} status - Story status
   * @returns {Promise<number>} - Count of stories
   */
  async getStoriesCountByStatus(status) {
    if (this.dbType === 'supabase') {
      const { count, error } = await this.supabase
        .from('story_status')
        .select('*', { count: 'exact', head: true })
        .eq('status', status);

      if (error) throw error;
      return count || 0;
    } else {
      const stmt = this.db.prepare(`
        SELECT COUNT(*) as count FROM story_status
        WHERE status = ?
      `);
      const result = stmt.get(status);
      return result.count || 0;
    }
  }

  /**
   * Get story status counts by status
   * @returns {Promise<Object>} - Object with status counts
   */
  async getStoryStatusCounts() {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .select('status');

      if (error) throw error;

      const counts = { in_progress: 0, completed: 0, canceled: 0, defunct: 0 };
      data.forEach(row => {
        counts[row.status] = (counts[row.status] || 0) + 1;
      });

      return counts;
    } else {
      const stmt = this.db.prepare(`
        SELECT status, COUNT(*) as count
        FROM story_status
        GROUP BY status
      `);
      const results = stmt.all();

      const counts = { in_progress: 0, completed: 0, canceled: 0, defunct: 0 };
      results.forEach(row => {
        counts[row.status] = row.count;
      });

      return counts;
    }
  }

  /**
   * Get contributor statistics
   * @returns {Promise<Array>} - Array of contributor stats
   */
  async getContributorStats() {
    if (this.dbType === 'supabase') {
      // Get contributor stats from story_contributors table
      const { data, error } = await this.supabase
        .from('story_contributors')
        .select('username, contribution_words, story_id');
      
      if (error) throw error;
      
      // Aggregate by username
      const contributorMap = new Map();
      
      data.forEach(row => {
        const username = row.username;
        if (!contributorMap.has(username)) {
          contributorMap.set(username, {
            username,
            total_words: 0,
            stories_contributed: 0
          });
        }
        
        const user = contributorMap.get(username);
        user.total_words += row.contribution_words || 0;
        user.stories_contributed += 1;
      });
      
      return Array.from(contributorMap.values());
    } else {
      // Get contributor stats from story_contributors table
      const stmt = this.db.prepare(`
        SELECT username, SUM(contribution_words) as total_words, COUNT(DISTINCT story_id) as stories_contributed
        FROM story_contributors
        GROUP BY username
      `);
      
      return stmt.all();
    }
  }

  /**
   * Get total stories count from flow_metadata
   * @returns {Promise<number>} - Total number of unique stories
   */
  async getTotalStoriesCount() {
    if (this.dbType === 'supabase') {
      const { count, error } = await this.supabase
        .from('flow_metadata')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;
      return count || 0;
    } else {
      const stmt = this.db.prepare('SELECT COUNT(*) as count FROM flow_metadata');
      const result = stmt.get();
      return result.count || 0;
    }
  }

  /**
   * Get total words from flow_metadata
   * @returns {Promise<number>} - Sum of all total_words
   */
  async getTotalWordsFromMetadata() {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('flow_metadata')
        .select('total_words');

      if (error) throw error;
      return data.reduce((sum, row) => sum + (row.total_words || 0), 0);
    } else {
      const stmt = this.db.prepare('SELECT SUM(total_words) as total FROM flow_metadata');
      const result = stmt.get();
      return result.total || 0;
    }
  }

  /**
   * Get count of completed stories that achieved 50k words
   * @returns {Promise<number>} - Count of completed stories >= 50k words
   */
  async getCompletedStoriesOver50k() {
    if (this.dbType === 'supabase') {
      const { count, error } = await this.supabase
        .from('story_status')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed')
        .gte('total_words', 50000);

      if (error) throw error;
      return count || 0;
    } else {
      const stmt = this.db.prepare(`
        SELECT COUNT(*) as count FROM story_status
        WHERE status = 'completed' AND total_words >= 50000
      `);
      const result = stmt.get();
      return result.count || 0;
    }
  }

  /**
   * Get database statistics
   * @returns {Promise<Object>} - Database stats
   */
  async getStats() {
    if (this.dbType === 'supabase') {
      const { count, error } = await this.supabase
        .from('story_status')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;

      return {
        totalStories: count,
        dbType: 'supabase',
      };
    } else {
      const stmt = this.db.prepare('SELECT COUNT(*) as count FROM story_status');
      const result = stmt.get();

      return {
        totalStories: result.count,
        dbType: 'sqlite',
      };
    }
  }

  // ========================================================================
  // STORY BRANCHING METHODS
  // ========================================================================

  /**
   * Create a new root story
   * @param {Object} storyData - Story data { flow_id, story_title, story_summary, created_by, contributors, total_words }
   * @returns {Promise<Object>} - Created story record
   */
  async createRootStory(storyData) {
    const { 
      flow_id, 
      story_title, 
      story_summary = null,
      created_by, 
      contributors = [], 
      total_words = 0,
      user_id = null 
    } = storyData;
    
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .insert([{
          flow_id,
          story_title,
          story_summary,
          story_type: 'root',
          created_by,
          user_id,
          total_words: total_words,
          popularity_score: 0.0,
          status: 'draft'
        }])
        .select()
        .single();

      if (error) throw error;
      
      // Set root_story_id to self
      const { error: updateError } = await this.supabase
        .from('story_status')
        .update({ root_story_id: data.id })
        .eq('id', data.id);
      
      if (updateError) throw updateError;
      
      // Add contributors to story_contributors table
      if (contributors.length > 0 && user_id) {
        for (const contributor of contributors) {
          await this.supabase
            .from('story_contributors')
            .insert({
              story_id: data.id,
              user_id: user_id,
              username: created_by,
              words_contributed: total_words,
              is_primary_author: true
            });
        }
      }
      
      return { ...data, root_story_id: data.id };
    } else {
      const stmt = this.db.prepare(`
        INSERT INTO story_status (
          flow_id, story_title, story_summary, story_type, created_by, user_id, 
          total_words, popularity_score, status
        ) VALUES (?, ?, ?, 'root', ?, ?, ?, 0.0, 'draft')
      `);
      
      const result = stmt.run(
        flow_id, 
        story_title, 
        story_summary,
        created_by, 
        user_id,
        total_words
      );
      
      // Set root_story_id to self
      const updateStmt = this.db.prepare('UPDATE story_status SET root_story_id = id WHERE id = ?');
      updateStmt.run(result.lastInsertRowid);
      
      // Add contributor to story_contributors table if user_id is provided
      if (user_id) {
        try {
          const contributorStmt = this.db.prepare(`
            INSERT INTO story_contributors (story_id, user_id, username, words_contributed, is_primary_author)
            VALUES (?, ?, ?, ?, 1)
          `);
          contributorStmt.run(result.lastInsertRowid, user_id, created_by, total_words);
        } catch (err) {
          console.log('Note: Could not add primary contributor:', err.message);
        }
      }
      
      const getStmt = this.db.prepare('SELECT * FROM story_status WHERE id = ?');
      return getStmt.get(result.lastInsertRowid);
    }
  }

  /**
   * Create a branch from an existing story
   * @param {Object} branchData - { parent_story_id, flow_id, story_title, created_by }
   * @returns {Promise<Object>} - Created branch record
   */
  async createStoryBranch(branchData) {
    const { parent_story_id, flow_id, story_title, created_by } = branchData;
    
    // Get parent story info
    const parentStory = await this.getStoryById(parent_story_id);
    if (!parentStory) {
      throw new Error('Parent story not found');
    }
    
    if (this.dbType === 'supabase') {
      // Create flow_metadata entry first
      await this.insertMetadata({
        created_by,
        title: story_title,
        totalWords: parentStory.total_words,
        flowId: flow_id,
        user_id: null
      });
      
      // Create branch story - starts as draft (v2 schema - no contributors column)
      const { data, error } = await this.supabase
        .from('story_status')
        .insert([{
          flow_id,
          story_title,
          story_type: 'branch',
          parent_story_id,
          root_story_id: parentStory.root_story_id || parent_story_id,
          branch_point_word_count: parentStory.total_words,
          created_by,
          total_words: parentStory.total_words, // Start with parent's word count
          status: 'draft'
        }])
        .select()
        .single();

      if (error) throw error;
      
      // Add initial contributor to story_contributors table
      await this.supabase
        .from('story_contributors')
        .insert({
          story_id: data.id,
          username: created_by,
          contribution_words: 0
        });
      
      // Create branch relationship
      const { error: branchError } = await this.supabase
        .from('story_branches')
        .insert([{
          parent_story_id,
          branch_story_id: data.id,
          created_by,
          branch_point_word_count: parentStory.total_words
        }]);
      
      if (branchError) throw branchError;
      
      // Increment parent's branch count
      const { error: updateError } = await this.supabase
        .from('story_status')
        .update({ total_branches: (parentStory.total_branches || 0) + 1 })
        .eq('id', parent_story_id);
      
      if (updateError) throw updateError;
      
      return data;
    } else {
      // Create flow_metadata entry first
      await this.insertMetadata({
        created_by,
        title: story_title,
        totalWords: parentStory.total_words,
        flowId: flow_id,
        user_id: null
      });
      
      // Create branch story - starts as draft (v2 schema - no contributors column)
      const stmt = this.db.prepare(`
        INSERT INTO story_status (
          flow_id, story_title, story_type, parent_story_id, root_story_id, 
          branch_point_word_count, created_by, total_words, status
        ) VALUES (?, ?, 'branch', ?, ?, ?, ?, ?, 'draft')
      `);
      
      const result = stmt.run(
        flow_id,
        story_title,
        parent_story_id,
        parentStory.root_story_id || parent_story_id,
        parentStory.total_words,
        created_by,
        parentStory.total_words
      );
      
      // Add initial contributor to story_contributors table
      try {
        const contributorStmt = this.db.prepare(`
          INSERT INTO story_contributors (story_id, username, contribution_words)
          VALUES (?, ?, 0)
        `);
        contributorStmt.run(result.lastInsertRowid, created_by);
      } catch (err) {
        console.log('Note: Could not add initial contributor:', err.message);
      }
      
      // Create branch relationship
      const branchStmt = this.db.prepare(`
        INSERT INTO story_branches (parent_story_id, branch_story_id, created_by, branch_point_word_count)
        VALUES (?, ?, ?, ?)
      `);
      branchStmt.run(parent_story_id, result.lastInsertRowid, created_by, parentStory.total_words);
      
      // Increment parent's branch count
      const updateStmt = this.db.prepare('UPDATE story_status SET total_branches = total_branches + 1 WHERE id = ?');
      updateStmt.run(parent_story_id);
      
      const getStmt = this.db.prepare('SELECT * FROM story_status WHERE id = ?');
      return getStmt.get(result.lastInsertRowid);
    }
  }

  /**
   * Get all root stories
   * @param {Object} filters - Optional filters { status, limit, offset }
   * @returns {Promise<Array>} - Array of root stories
   */
  async getRootStories(filters = {}) {
    const { status, limit = 50, offset = 0 } = filters;
    
    if (this.dbType === 'supabase') {
      let query = this.supabase
        .from('story_status')
        .select('*')
        .eq('story_type', 'root')
        .order('last_updated_timestamp', { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (status && status !== 'all') {
        query = query.eq('status', status);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      // Ensure compatibility with frontend which expects `branch_count`
      const rows = (data || []).map(r => ({
        ...r,
        branch_count: typeof r.branch_count !== 'undefined' ? r.branch_count : (r.total_branches || 0)
      }));
      return rows;
    } else {
      let sql = `
        SELECT * FROM story_status 
        WHERE story_type = 'root'
      `;
      
      if (status && status !== 'all') {
        sql += ` AND status = '${status}'`;
      }
      
      sql += ` ORDER BY last_updated_timestamp DESC LIMIT ? OFFSET ?`;
      
      const stmt = this.db.prepare(sql);
      const rows = stmt.all(limit, offset);
      return rows.map(r => ({
        ...r,
        branch_count: typeof r.branch_count !== 'undefined' ? r.branch_count : (r.total_branches || 0)
      }));
    }
  }

  /**
   * Get all stories (roots and branches)
   * @param {Object} filters - { status, limit, offset }
   * @returns {Promise<Array>} - Array of all stories
   */
  async getAllStories(filters = {}) {
    const { status, limit = 50, offset = 0 } = filters;
    
    if (this.dbType === 'supabase') {
      let query = this.supabase
        .from('story_status')
        .select('*')
        .order('last_updated_timestamp', { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (status && status !== 'all') {
        query = query.eq('status', status);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      const rows = (data || []).map(r => ({
        ...r,
        branch_count: typeof r.branch_count !== 'undefined' ? r.branch_count : (r.total_branches || 0)
      }));
      return rows;
    } else {
      let sql = `SELECT * FROM story_status WHERE 1=1`;
      
      if (status && status !== 'all') {
        sql += ` AND status = '${status}'`;
      }
      
      sql += ` ORDER BY last_updated_timestamp DESC LIMIT ? OFFSET ?`;
      
      const stmt = this.db.prepare(sql);
      const rows = stmt.all(limit, offset);
      return rows.map(r => ({
        ...r,
        branch_count: typeof r.branch_count !== 'undefined' ? r.branch_count : (r.total_branches || 0)
      }));
    }
  }

  /**
   * Get branches for a specific story
   * @param {number} storyId - Parent story ID
   * @returns {Promise<Array>} - Array of branch stories
   */
  async getStoryBranches(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_branches')
        .select(`
          *,
          branch_story:branch_story_id (*)
        `)
        .eq('parent_story_id', storyId);
      
      if (error) throw error;
      return data?.map(b => b.branch_story) || [];
    } else {
      const stmt = this.db.prepare(`
        SELECT s.* 
        FROM story_status s
        INNER JOIN story_branches b ON s.id = b.branch_story_id
        WHERE b.parent_story_id = ?
        ORDER BY s.created_timestamp DESC
      `);
      return stmt.all(storyId);
    }
  }

  /**
   * Get story by ID
   * @param {number} storyId - Story ID
   * @returns {Promise<Object|null>} - Story record or null
   */
  async getStoryById(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .select('*')
        .eq('id', storyId)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      return data;
    } else {
      const stmt = this.db.prepare('SELECT * FROM story_status WHERE id = ?');
      return stmt.get(storyId) || null;
    }
  }

  /**
   * Get story by flow_id
   * @param {string} flowId - Flow ID
   * @returns {Promise<Object|null>} - Story record or null
   */
  async getStoryByFlowId(flowId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .select('*')
        .eq('flow_id', flowId)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data;
    } else {
      const stmt = this.db.prepare('SELECT * FROM story_status WHERE flow_id = ?');
      return stmt.get(flowId) || null;
    }
  }

  /**
   * Add contributor to story
   * @param {number} storyId - Story ID
   * @param {string} username - Username to add
   * @returns {Promise<void>}
   */
  async addContributor(storyId, username, wordCount = 0) {
    if (this.dbType === 'supabase') {
      const { error } = await this.supabase
        .from('story_contributors')
        .insert([{
          story_id: storyId,
          username,
          contribution_words: wordCount
        }])
        .on_conflict('story_id,username')
        .merge();
      
      if (error && error.code !== '23505') { // Ignore duplicate key errors
        throw error;
      }
    } else {
      // Check if contributor exists
      const checkStmt = this.db.prepare(`
        SELECT contribution_words FROM story_contributors 
        WHERE story_id = ? AND username = ?
      `);
      const existing = checkStmt.get(storyId, username);
      
      if (existing) {
        // Update existing contributor's word count and last contribution timestamp
        const updateStmt = this.db.prepare(`
          UPDATE story_contributors 
          SET contribution_words = ?, last_contribution_date = CURRENT_TIMESTAMP
          WHERE story_id = ? AND username = ?
        `);
        updateStmt.run(wordCount, storyId, username);
      } else {
        // Insert new contributor with current timestamp
        const insertStmt = this.db.prepare(`
          INSERT INTO story_contributors (story_id, username, contribution_words, last_contribution_date)
          VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        `);
        insertStmt.run(storyId, username, wordCount);
      }
    }
  }

  /**
   * Update contributors JSON field in story_status
   * This maintains the contributors array for compatibility
   * @param {number} storyId - Story ID
   * @param {string} username - Username
   * @param {number} wordCount - Total word count for this contributor
   */
  async updateContributorsJSON(storyId, username, wordCount) {
    // V2 schema: Use story_contributors table instead of JSON column
    // This method now wraps addContributor for backward compatibility
    // addContributor already handles both insert and update cases
    await this.addContributor(storyId, username, wordCount);
  }

  /**
   * Get all contributors for a story
   * @param {number} storyId - Story ID
   * @returns {Promise<Array>} - Array of contributors
   */
  async getStoryContributors(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_contributors')
        .select('*')
        .eq('story_id', storyId)
        .order('contribution_words', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } else {
      const stmt = this.db.prepare(`
        SELECT * FROM story_contributors 
        WHERE story_id = ? 
        ORDER BY contribution_words DESC
      `);
      return stmt.all(storyId);
    }
  }

  /**
   * Delete a story and all related data
   * @param {number} storyId - Story ID
   * @returns {Promise<void>}
   */
  async deleteStory(storyId) {
    if (this.dbType === 'supabase') {
      // Supabase should handle cascading deletes automatically
      const { error } = await this.supabase
        .from('story_status')
        .delete()
        .eq('id', storyId);
      
      if (error) throw error;
    } else {
      // SQLite - delete related records first, then the story
      // Note: CASCADE should handle this automatically if properly configured,
      // but we'll be explicit for safety
      
      // Delete contributors
      const deleteContributors = this.db.prepare('DELETE FROM story_contributors WHERE story_id = ?');
      deleteContributors.run(storyId);
      
      // Delete cancellation votes
      const deleteVotes = this.db.prepare('DELETE FROM story_cancellation_votes WHERE story_id = ?');
      deleteVotes.run(storyId);
      
      // Delete branch relationships where this is the parent
      const deleteBranchesAsParent = this.db.prepare('DELETE FROM story_branches WHERE parent_story_id = ?');
      deleteBranchesAsParent.run(storyId);
      
      // Delete branch relationships where this is the branch
      const deleteBranchesAsBranch = this.db.prepare('DELETE FROM story_branches WHERE branch_story_id = ?');
      deleteBranchesAsBranch.run(storyId);
      
      // Delete from story_status
      const deleteStory = this.db.prepare('DELETE FROM story_status WHERE id = ?');
      deleteStory.run(storyId);
    }
  }

  /**
   * Vote to cancel a story
   * @param {number} storyId - Story ID
   * @param {string} username - Username voting
   * @param {string} vote - 'cancel' or 'continue'
   * @returns {Promise<Object>} - Vote result with cancellation status
   */
  async voteStoryCancel(storyId, username, vote) {
    if (this.dbType === 'supabase') {
      // Insert or update vote
      const { error } = await this.supabase
        .from('story_cancellation_votes')
        .upsert([{ story_id: storyId, username, vote }]);
      
      if (error) throw error;
      
      // Check if story should be cancelled
      const shouldCancel = await this.checkCancellationVotes(storyId);
      
      if (shouldCancel) {
        await this.supabase
          .from('story_status')
          .update({ status: 'cancelled' })
          .eq('id', storyId);
      }
      
      return { voted: true, cancelled: shouldCancel };
    } else {
      // Insert or replace vote
      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO story_cancellation_votes (story_id, username, vote, voted_at)
        VALUES (?, ?, ?, datetime('now'))
      `);
      stmt.run(storyId, username, vote);
      
      // Check if story should be cancelled
      const shouldCancel = await this.checkCancellationVotes(storyId);
      
      if (shouldCancel) {
        const updateStmt = this.db.prepare("UPDATE story_status SET status = 'cancelled' WHERE id = ?");
        updateStmt.run(storyId);
      }
      
      return { voted: true, cancelled: shouldCancel };
    }
  }

  /**
   * Check if story has majority votes for cancellation
   * @param {number} storyId - Story ID
   * @returns {Promise<boolean>} - True if should be cancelled
   */
  async checkCancellationVotes(storyId) {
    if (this.dbType === 'supabase') {
      // Get total contributors
      const { count: totalContributors } = await this.supabase
        .from('story_contributors')
        .select('*', { count: 'exact', head: true })
        .eq('story_id', storyId);
      
      // Get cancel votes
      const { count: cancelVotes } = await this.supabase
        .from('story_cancellation_votes')
        .select('*', { count: 'exact', head: true })
        .eq('story_id', storyId)
        .eq('vote', 'cancel');
      
      return totalContributors > 0 && (cancelVotes / totalContributors) > 0.5;
    } else {
      const stmt = this.db.prepare(`
        SELECT 
          (SELECT COUNT(*) FROM story_contributors WHERE story_id = ?) as total_contributors,
          (SELECT COUNT(*) FROM story_cancellation_votes WHERE story_id = ? AND vote = 'cancel') as cancel_votes
      `);
      
      const result = stmt.get(storyId, storyId);
      return result.total_contributors > 0 && (result.cancel_votes / result.total_contributors) > 0.5;
    }
  }

  /**
   * Promote branch to root story (when it reaches 50k words)
   * @param {number} branchId - Branch story ID
   * @returns {Promise<Object>} - Updated story
   */
  async promoteBranchToRoot(branchId) {
    const story = await this.getStoryById(branchId);
    
    if (!story) {
      throw new Error('Branch not found');
    }
    
    if (story.story_type !== 'branch') {
      throw new Error('Story is not a branch');
    }
    
    if (story.total_words < 50000) {
      throw new Error('Branch must have at least 50,000 words to be promoted');
    }
    
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .update({
          story_type: 'root',
          status: 'completed',
          completed_date: new Date().toISOString(),
          is_locked: true,
          parent_story_id: null, // Detach from parent
          root_story_id: branchId // Becomes its own root
        })
        .eq('id', branchId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        UPDATE story_status 
        SET story_type = 'root',
            status = 'completed',
            completed_date = datetime('now'),
            is_locked = 1,
            parent_story_id = NULL,
            root_story_id = id
        WHERE id = ?
      `);
      
      stmt.run(branchId);
      return this.getStoryById(branchId);
    }
  }

  /**
   * Mark stories as defunct if inactive for 3+ months
   * @returns {Promise<number>} - Number of stories marked defunct
   */
  async markDefunctStories() {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .update({ status: 'defunct' })
        .eq('status', 'in_progress')
        .lt('last_updated_timestamp', threeMonthsAgo.toISOString())
        .select();
      
      if (error) throw error;
      return data?.length || 0;
    } else {
      const stmt = this.db.prepare(`
        UPDATE story_status
        SET status = 'defunct'
        WHERE status = 'in_progress'
          AND datetime(last_updated_timestamp) < datetime(?)
      `);
      
      const result = stmt.run(threeMonthsAgo.toISOString());
      return result.changes;
    }
  }

  /**
   * Get story tree (visualize branches)
   * @param {number} rootStoryId - Root story ID
   * @returns {Promise<Object>} - Tree structure
   */
  async getStoryTree(rootStoryId) {
    const rootStory = await this.getStoryById(rootStoryId);
    if (!rootStory) return null;
    
    const buildTree = async (storyId) => {
      const story = await this.getStoryById(storyId);
      const branches = await this.getStoryBranches(storyId);
      
      return {
        ...story,
        branches: await Promise.all(branches.map(b => buildTree(b.id)))
      };
    };
    
    return buildTree(rootStoryId);
  }

  /**
   * Save story as draft (update content and metadata)
   * @param {string} flowId - Unique story identifier
   * @param {Object} draftData - { title, content, wordCount, username }
   * @returns {Promise<Object>} - Updated story record
   */
  async saveDraft(flowId, draftData) {
    const { title, content, wordCount, username } = draftData;
    
    // Update story metadata
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .update({
          story_title: title,
          total_words: wordCount,
          last_updated_timestamp: new Date().toISOString(),
          status: 'draft'
        })
        .eq('flow_id', flowId)
        .select()
        .single();
      
      if (error) throw error;
      
      // Update contributor info with actual word count
      await this.addContributor(data.id, username, wordCount);
      
      // Update contributors JSON field for backward compatibility
      await this.updateContributorsJSON(data.id, username, wordCount);
      
      return data;
    } else {
      const stmt = this.db.prepare(`
        UPDATE story_status 
        SET story_title = ?, total_words = ?, last_updated_timestamp = CURRENT_TIMESTAMP, status = 'draft'
        WHERE flow_id = ?
      `);
      
      stmt.run(title, wordCount, flowId);
      
      // Get updated story
      const getStmt = this.db.prepare('SELECT * FROM story_status WHERE flow_id = ?');
      const story = getStmt.get(flowId);
      
      if (story) {
        // Update contributor info with actual word count
        await this.addContributor(story.id, username, wordCount);
        
        // Update contributors JSON field for backward compatibility
        await this.updateContributorsJSON(story.id, username, wordCount);
      }
      
      return story;
    }
  }

  /**
   * Publish draft to in_progress status
   * @param {string} flowId - Unique story identifier
   * @returns {Promise<Object>} - Updated story record
   */
  async publishDraft(flowId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .update({
          status: 'in_progress',
          last_updated_timestamp: new Date().toISOString()
        })
        .eq('flow_id', flowId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        UPDATE story_status 
        SET status = 'in_progress', last_updated_timestamp = CURRENT_TIMESTAMP
        WHERE flow_id = ?
      `);
      
      stmt.run(flowId);
      
      const getStmt = this.db.prepare('SELECT * FROM story_status WHERE flow_id = ?');
      return getStmt.get(flowId);
    }
  }

  /**
   * Check if user can edit a draft
   * @param {string} flowId - Unique story identifier
   * @param {string} username - Username to check
   * @returns {Promise<boolean>} - Whether user can edit
   */
  async canEditDraft(flowId, username) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_status')
        .select('created_by, status')
        .eq('flow_id', flowId)
        .single();
      
      if (error) throw error;
      
      // Check if user is creator or contributor
      const isCreator = data.created_by === username;
      
      // Check if user is a contributor (story_id in contributors table references story_status.id)
      const { data: contributorData } = await this.supabase
        .from('story_contributors')
        .select('id')
        .eq('story_id', data.id)
        .eq('username', username)
        .single();
      
      return isCreator || !!contributorData;
    } else {
      const stmt = this.db.prepare(`
        SELECT created_by, status, id FROM story_status WHERE flow_id = ?
      `);
      
      const story = stmt.get(flowId);
      
      if (!story) return false;
      
      // Check if user is creator
      const isCreator = story.created_by === username;
      
      // Check if user is a contributor
      const contributorStmt = this.db.prepare(`
        SELECT id FROM story_contributors WHERE story_id = ? AND username = ?
      `);
      
      const contributor = contributorStmt.get(story.id, username);
      
      return isCreator || !!contributor;
    }
  }

  /**
   * Close database connection
   */
  close() {
    if (this.dbType === 'sqlite' && this.db) {
      this.db.close();
      console.log('✓ SQLite connection closed');
    }
  }

  /**
   * Ensure story_status row exists for a flow_id and update contributor counts
   * Creates or updates a story_status record and keeps story_contributors & contributors JSON in sync
   */
  async ensureStoryStatusFromMetadata(flowId, storyTitle, username, totalWords = 0) {
    if (this.dbType === 'supabase') {
      // Try to find existing story_status by flow_id
      const { data: existing, error: getErr } = await this.supabase
        .from('story_status')
        .select('*')
        .eq('flow_id', flowId)
        .single();

      if (getErr && getErr.code !== 'PGRST116') throw getErr;

      if (existing) {
        // Update totals and contributors
        const { error: upd } = await this.supabase
          .from('story_status')
          .update({ story_title: storyTitle, total_words: totalWords, last_updated_timestamp: new Date().toISOString(), status: 'in_progress' })
          .eq('id', existing.id);
        if (upd) throw upd;

        await this.addContributor(existing.id, username, totalWords);
        await this.updateContributorsJSON(existing.id, username, totalWords);
        return await this.getStoryById(existing.id);
      } else {
        const { data, error } = await this.supabase
          .from('story_status')
          .insert([{ flow_id: flowId, story_title: storyTitle, story_type: 'root', created_by: username, contributors: [{ username, contribution_words: totalWords }], total_words: totalWords, status: 'in_progress' }])
          .select()
          .single();
        if (error) throw error;

        // Set root_story_id to self
        const { error: setRootErr } = await this.supabase.from('story_status').update({ root_story_id: data.id }).eq('id', data.id);
        if (setRootErr) throw setRootErr;
        return data;
      }
    } else {
      // SQLite path
      const getStmt = this.db.prepare('SELECT * FROM story_status WHERE flow_id = ?');
      const story = getStmt.get(flowId);

      if (story) {
        const updateStmt = this.db.prepare('UPDATE story_status SET story_title = ?, total_words = ?, last_updated_timestamp = CURRENT_TIMESTAMP, status = ? WHERE id = ?');
        updateStmt.run(storyTitle, totalWords, 'in_progress', story.id);

        await this.addContributor(story.id, username, totalWords);
        await this.updateContributorsJSON(story.id, username, totalWords);

        const refreshed = this.db.prepare('SELECT * FROM story_status WHERE id = ?').get(story.id);
        return refreshed;
      } else {
        const insertStmt = this.db.prepare(`
          INSERT INTO story_status (flow_id, story_title, story_type, created_by, total_words, status)
          VALUES (?, ?, 'root', ?, ?, 'in_progress')
        `);
        const result = insertStmt.run(flowId, storyTitle, username, totalWords);

        // Set root_story_id to self
        const updateRoot = this.db.prepare('UPDATE story_status SET root_story_id = id WHERE id = ?');
        updateRoot.run(result.lastInsertRowid);

        // Add to story_contributors table
        await this.addContributor(result.lastInsertRowid, username, totalWords);

        const getStmt2 = this.db.prepare('SELECT * FROM story_status WHERE id = ?');
        return getStmt2.get(result.lastInsertRowid);
      }
    }
  }

  /**
   * Migrate existing flow_metadata into story_status table (used for older installs)
   */
  async migrateToStoryStatus() {
    if (this.dbType !== 'sqlite') {
      console.log('migrateToStoryStatus: skipping non-sqlite DB');
      return;
    }

    const db = this.db;
    try {
      const storyStatusCount = db.prepare('SELECT COUNT(*) as count FROM story_status').get();
      if (storyStatusCount.count > 0) {
        console.log('migrateToStoryStatus: story_status already has data, skipping');
        return;
      }

      const flowMetadata = db.prepare('SELECT * FROM flow_metadata').all();
      const insertStoryStmt = db.prepare(`
        INSERT INTO story_status (
          story_title,
          total_words,
          status,
          last_updated_timestamp,
          flow_id,
          created_by,
          user_id,
          created_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      let migratedCount = 0;
      for (const story of flowMetadata) {
        // Insert into story_status (no more contributors column in v2)
        const result = insertStoryStmt.run(
          story.title, 
          story.total_words, 
          'in_progress', 
          story.last_edit_date, 
          story.flow_id, 
          story.username,
          null, // user_id - will be null for old data
          story.created_date
        );
        
        // Optionally insert into story_contributors for the original author
        const storyId = result.lastInsertRowid;
        try {
          db.prepare(`
            INSERT INTO story_contributors (story_id, user_id, username, words_contributed, is_primary_author, joined_date)
            SELECT ?, u.id, ?, ?, 1, ?
            FROM users u WHERE u.username = ?
          `).run(storyId, story.username, story.total_words, story.created_date, story.username);
        } catch (e) {
          // Ignore if user doesn't exist in users table
          console.log(`Note: Could not link contributor for story ${story.flow_id}: ${e.message}`);
        }
        
        migratedCount++;
      }

      console.log(`migrateToStoryStatus: migrated ${migratedCount} stories`);
    } catch (err) {
      console.error('migrateToStoryStatus failed:', err);
      throw err;
    }
  }

  /**
   * Migrate branching: create story_contributors, story_branches, etc, and populate contributors
   */
  async migrateToBranching() {
    if (this.dbType !== 'sqlite') {
      console.log('migrateToBranching: skipping non-sqlite DB');
      return;
    }

    const db = this.db;
    try {
      // Check if story_contributors table exists - if it does, schema v2.0 is already in place
      const tableCheck = db.prepare(`
        SELECT name FROM sqlite_master WHERE type='table' AND name='story_contributors'
      `).get();
      
      if (tableCheck) {
        console.log('migrateToBranching: story_contributors table exists, skipping migration (v2.0 schema detected)');
        return;
      }

      db.exec('BEGIN TRANSACTION');

      // Add columns safely (skipping if exist)
      const newColumns = [
        { name: 'story_type', definition: "TEXT DEFAULT 'root' CHECK (story_type IN ('root', 'branch'))" },
        { name: 'parent_story_id', definition: 'INTEGER REFERENCES story_status(id) ON DELETE SET NULL' },
        { name: 'root_story_id', definition: 'INTEGER REFERENCES story_status(id) ON DELETE SET NULL' },
        { name: 'branch_point_word_count', definition: 'INTEGER DEFAULT 0' },
        { name: 'completed_date', definition: 'TEXT' },
        { name: 'created_by', definition: 'TEXT' },
        { name: 'is_locked', definition: 'INTEGER DEFAULT 0' },
        { name: 'branch_count', definition: 'INTEGER DEFAULT 0' }
      ];

      for (const col of newColumns) {
        try {
          db.exec(`ALTER TABLE story_status ADD COLUMN ${col.name} ${col.definition}`);
        } catch (e) {
          // ignore duplicate column error
        }
      }

      // Create story_contributors table
      db.exec(`
        CREATE TABLE IF NOT EXISTS story_contributors (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
          username TEXT NOT NULL,
          contribution_words INTEGER DEFAULT 0,
          joined_date TEXT DEFAULT (datetime('now')),
          last_contribution_date TEXT DEFAULT (datetime('now')),
          UNIQUE(story_id, username)
        )
      `);

      // Create story_branches table
      db.exec(`
        CREATE TABLE IF NOT EXISTS story_branches (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          parent_story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
          branch_story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
          created_by TEXT NOT NULL,
          created_at TEXT DEFAULT (datetime('now')),
          branch_point_word_count INTEGER DEFAULT 0,
          UNIQUE(parent_story_id, branch_story_id)
        )
      `);

      // Create story_cancellation_votes table
      db.exec(`
        CREATE TABLE IF NOT EXISTS story_cancellation_votes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
          username TEXT NOT NULL,
          vote_date TEXT DEFAULT (datetime('now')),
          UNIQUE(story_id, username)
        )
      `);

      // Create indexes
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_story_contributors_story ON story_contributors(story_id);
        CREATE INDEX IF NOT EXISTS idx_story_contributors_username ON story_contributors(username);
        CREATE INDEX IF NOT EXISTS idx_story_branches_parent ON story_branches(parent_story_id);
        CREATE INDEX IF NOT EXISTS idx_story_branches_branch ON story_branches(branch_story_id);
        CREATE INDEX IF NOT EXISTS idx_cancellation_votes_story ON story_cancellation_votes(story_id);
      `);

      // Note: Skipping contributor population from story_status.contributors column
      // as v2.0 schema doesn't have this column. Contributors should be added via API.

      db.exec('COMMIT');
      console.log('migrateToBranching: completed');

      // Rebuild leaderboards from story_contributors so leaderboard table is usable
      try {
        await this.rebuildLeaderboards();
        console.log('rebuildLeaderboards: completed');
      } catch (e) {
        console.error('rebuildLeaderboards failed:', e);
      }
    } catch (err) {
      db.exec('ROLLBACK');
      console.error('migrateToBranching failed:', err);
      throw err;
    }
  }

  /**
   * Rebuild the leaderboards table from story_contributors aggregates
   */
  async rebuildLeaderboards() {
    if (this.dbType !== 'sqlite') {
      console.log('rebuildLeaderboards: skipping non-sqlite DB');
      return;
    }

    const db = this.db;
    try {
      // Aggregate contributor totals
      const rows = db.prepare(`
        SELECT username, SUM(contribution_words) as total_words, COUNT(DISTINCT story_id) as total_stories
        FROM story_contributors
        GROUP BY username
      `).all();

      // Clear existing leaderboard
      db.prepare('DELETE FROM leaderboards').run();

      const insert = db.prepare(`
        INSERT INTO leaderboards (username, total_words, total_stories, avg_words_per_story, last_updated)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `);

      for (const r of rows) {
        const avg = r.total_stories > 0 ? (r.total_words / r.total_stories) : 0;
        insert.run(r.username, r.total_words, r.total_stories, avg);
      }
    } catch (err) {
      console.error('rebuildLeaderboards error:', err);
      throw err;
    }
  }

  // ============================================================================
  // BOOKMARKS METHODS (v2.0)
  // ============================================================================

  /**
   * Create or update a bookmark for a user
   */
  async createBookmark(userId, storyId, positionPercentage = 0) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('bookmarks')
        .upsert({ user_id: userId, story_id: storyId, position_percentage: positionPercentage })
        .select();
      
      if (error) throw error;
      return data[0];
    } else {
      const stmt = this.db.prepare(`
        INSERT INTO bookmarks (user_id, story_id, position_percentage, created_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id, story_id) DO UPDATE SET
          position_percentage = excluded.position_percentage
      `);
      const result = stmt.run(userId, storyId, positionPercentage);
      return { id: result.lastInsertRowid, user_id: userId, story_id: storyId, position_percentage: positionPercentage };
    }
  }

  /**
   * Get all bookmarks for a user
   */
  async getUserBookmarks(userId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('bookmarks')
        .select('*, story_status(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT b.*, s.story_title, s.total_words, s.status
        FROM bookmarks b
        JOIN story_status s ON b.story_id = s.id
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC
      `);
      return stmt.all(userId);
    }
  }

  /**
   * Delete a bookmark
   */
  async deleteBookmark(userId, storyId) {
    if (this.dbType === 'supabase') {
      const { error } = await this.supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', userId)
        .eq('story_id', storyId);
      
      if (error) throw error;
      return { success: true };
    } else {
      const stmt = this.db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND story_id = ?');
      stmt.run(userId, storyId);
      return { success: true };
    }
  }

  // ============================================================================
  // READING PROGRESS METHODS (v2.0)
  // ============================================================================

  /**
   * Update reading progress for a user
   */
  async updateReadingProgress(userId, storyId, lastPosition, isCompleted = false) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('reading_progress')
        .upsert({ 
          user_id: userId, 
          story_id: storyId, 
          last_position: lastPosition,
          is_completed: isCompleted,
          last_read_at: new Date().toISOString()
        })
        .select();
      
      if (error) throw error;
      return data[0];
    } else {
      const stmt = this.db.prepare(`
        INSERT INTO reading_progress (user_id, story_id, last_position, is_completed, last_read_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(user_id, story_id) DO UPDATE SET
          last_position = excluded.last_position,
          is_completed = excluded.is_completed,
          last_read_at = CURRENT_TIMESTAMP
      `);
      const result = stmt.run(userId, storyId, lastPosition, isCompleted ? 1 : 0);
      return { id: result.lastInsertRowid, user_id: userId, story_id: storyId, last_position: lastPosition, is_completed: isCompleted };
    }
  }

  /**
   * Get reading progress for a user and story
   */
  async getReadingProgress(userId, storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('reading_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('story_id', storyId)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT * FROM reading_progress
        WHERE user_id = ? AND story_id = ?
      `);
      return stmt.get(userId, storyId);
    }
  }

  /**
   * Get all reading progress for a user
   */
  async getUserReadingProgress(userId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('reading_progress')
        .select('*, story_status(*)')
        .eq('user_id', userId)
        .order('last_read_at', { ascending: false });
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT rp.*, s.story_title, s.total_words, s.status
        FROM reading_progress rp
        JOIN story_status s ON rp.story_id = s.id
        WHERE rp.user_id = ?
        ORDER BY rp.last_read_at DESC
      `);
      return stmt.all(userId);
    }
  }

  // ============================================================================
  // STORY TAGS METHODS (v2.0)
  // ============================================================================

  /**
   * Add a tag to a story
   */
  async addStoryTag(storyId, tag) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_tags')
        .insert({ story_id: storyId, tag: tag.toLowerCase() })
        .select();
      
      if (error && error.code !== '23505') throw error; // Ignore duplicate
      return data ? data[0] : null;
    } else {
      try {
        const stmt = this.db.prepare(`
          INSERT INTO story_tags (story_id, tag, created_at)
          VALUES (?, ?, CURRENT_TIMESTAMP)
        `);
        const result = stmt.run(storyId, tag.toLowerCase());
        return { id: result.lastInsertRowid, story_id: storyId, tag: tag.toLowerCase() };
      } catch (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return null; // Tag already exists
        }
        throw err;
      }
    }
  }

  /**
   * Get all tags for a story
   */
  async getStoryTags(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_tags')
        .select('*')
        .eq('story_id', storyId)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT * FROM story_tags
        WHERE story_id = ?
        ORDER BY created_at ASC
      `);
      return stmt.all(storyId);
    }
  }

  /**
   * Search stories by tag
   */
  async searchStoriesByTag(tag, limit = 20) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_tags')
        .select('*, story_status(*)')
        .eq('tag', tag.toLowerCase())
        .limit(limit);
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        SELECT s.*, GROUP_CONCAT(t.tag) as tags
        FROM story_status s
        JOIN story_tags t ON s.id = t.story_id
        WHERE t.tag = ?
        GROUP BY s.id
        LIMIT ?
      `);
      return stmt.all(tag.toLowerCase(), limit);
    }
  }

  /**
   * Delete a tag from a story
   */
  async deleteStoryTag(storyId, tag) {
    if (this.dbType === 'supabase') {
      const { error } = await this.supabase
        .from('story_tags')
        .delete()
        .eq('story_id', storyId)
        .eq('tag', tag.toLowerCase());
      
      if (error) throw error;
      return { success: true };
    } else {
      const stmt = this.db.prepare('DELETE FROM story_tags WHERE story_id = ? AND tag = ?');
      stmt.run(storyId, tag.toLowerCase());
      return { success: true };
    }
  }

  // ============================================================================
  // STORY METRICS METHODS (v2.0)
  // ============================================================================

  /**
   * Get or create story metrics
   */
  async getStoryMetrics(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_metrics')
        .select('*')
        .eq('story_id', storyId)
        .single();
      
      if (error && error.code === 'PGRST116') {
        // Create if doesn't exist
        return await this.createStoryMetrics(storyId);
      }
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare('SELECT * FROM story_metrics WHERE story_id = ?');
      let metrics = stmt.get(storyId);
      
      if (!metrics) {
        metrics = await this.createStoryMetrics(storyId);
      }
      return metrics;
    }
  }

  /**
   * Create initial story metrics
   */
  async createStoryMetrics(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_metrics')
        .insert({ 
          story_id: storyId, 
          reads: 0, 
          likes: 0, 
          forks: 0, 
          comments: 0,
          avg_read_time: 0,
          unique_readers: 0
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        INSERT INTO story_metrics (story_id, reads, likes, forks, comments, avg_read_time, unique_readers, last_metric_update)
        VALUES (?, 0, 0, 0, 0, 0.0, 0, CURRENT_TIMESTAMP)
      `);
      const result = stmt.run(storyId);
      return { 
        id: result.lastInsertRowid, 
        story_id: storyId, 
        reads: 0, 
        likes: 0, 
        forks: 0, 
        comments: 0,
        avg_read_time: 0,
        unique_readers: 0
      };
    }
  }

  /**
   * Increment story reads
   */
  async incrementStoryReads(storyId, userId = null) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase.rpc('increment_story_reads', { 
        p_story_id: storyId,
        p_user_id: userId
      });
      if (error) throw error;
      return data;
    } else {
      // Increment reads
      const updateStmt = this.db.prepare(`
        UPDATE story_metrics
        SET reads = reads + 1,
            unique_readers = CASE WHEN ? IS NOT NULL THEN unique_readers + 1 ELSE unique_readers END,
            last_metric_update = CURRENT_TIMESTAMP
        WHERE story_id = ?
      `);
      updateStmt.run(userId ? 1 : 0, storyId);
      
      return await this.getStoryMetrics(storyId);
    }
  }

  /**
   * Increment story likes
   */
  async incrementStoryLikes(storyId) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_metrics')
        .update({ likes: this.supabase.sql`likes + 1`, last_metric_update: new Date().toISOString() })
        .eq('story_id', storyId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } else {
      const stmt = this.db.prepare(`
        UPDATE story_metrics
        SET likes = likes + 1,
            last_metric_update = CURRENT_TIMESTAMP
        WHERE story_id = ?
      `);
      stmt.run(storyId);
      return await this.getStoryMetrics(storyId);
    }
  }

  /**
   * Update story metrics
   */
  async updateStoryMetrics(storyId, updates) {
    if (this.dbType === 'supabase') {
      const { data, error } = await this.supabase
        .from('story_metrics')
        .update({ ...updates, last_metric_update: new Date().toISOString() })
        .eq('story_id', storyId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } else {
      const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
      const values = Object.values(updates);
      
      const stmt = this.db.prepare(`
        UPDATE story_metrics
        SET ${fields}, last_metric_update = CURRENT_TIMESTAMP
        WHERE story_id = ?
      `);
      stmt.run(...values, storyId);
      return await this.getStoryMetrics(storyId);
    }
  }
}

export default DatabaseService;
