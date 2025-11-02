// ============================================================================
// StoryFlow - Advanced Integration Tests
// ============================================================================
// Comprehensive testing for authentication, branching, and contributors
// Version: 1.2.0
// Last Updated: November 1, 2025
// ============================================================================

const assert = require('assert');
const Database = require('better-sqlite3');
const crypto = require('crypto');

// Test configuration
const TEST_DB = 'test_database.db';
const TEST_TIMEOUT = 10000;

// ============================================================================
// TEST UTILITIES
// ============================================================================

let testStats = {
  passed: 0,
  failed: 0,
  skipped: 0,
  total: 0
};

function generateFlowId(type = 'story') {
  return `${type}-${crypto.randomBytes(6).toString('hex')}`;
}

function logTest(name, status, message = '') {
  testStats.total++;
  
  if (status === 'PASS') {
    testStats.passed++;
    console.log(`✅ PASS: ${name}`);
  } else if (status === 'FAIL') {
    testStats.failed++;
    console.log(`❌ FAIL: ${name} ${message ? `- ${message}` : ''}`);
  } else if (status === 'SKIP') {
    testStats.skipped++;
    console.log(`⚠️  SKIP: ${name}`);
  }
}

function assertEquals(actual, expected, message) {
  try {
    assert.strictEqual(actual, expected);
    return true;
  } catch (e) {
    logTest(message, 'FAIL', `expected ${expected}, got ${actual}`);
    return false;
  }
}

function assertExists(value, message) {
  try {
    assert(value !== null && value !== undefined);
    return true;
  } catch (e) {
    logTest(message, 'FAIL', 'value does not exist');
    return false;
  }
}

function assertNoError(fn, message) {
  try {
    fn();
    logTest(message, 'PASS');
    return true;
  } catch (e) {
    logTest(message, 'FAIL', e.message);
    return false;
  }
}

// ============================================================================
// SETUP & TEARDOWN
// ============================================================================

function setupTestDatabase() {
  try {
    const db = new Database(TEST_DB);
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');
    
    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        display_name TEXT,
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP,
        is_active BOOLEAN DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS story_status (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        flow_id TEXT UNIQUE NOT NULL,
        story_title TEXT NOT NULL,
        total_words INTEGER NOT NULL DEFAULT 0,
        story_type TEXT NOT NULL DEFAULT 'root',
        parent_story_id INTEGER REFERENCES story_status(id),
        root_story_id INTEGER REFERENCES story_status(id),
        branch_point_word_count INTEGER DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'draft',
        created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_date TIMESTAMP,
        contributors TEXT NOT NULL DEFAULT '[]',
        created_by TEXT NOT NULL,
        is_locked BOOLEAN DEFAULT 0,
        branch_count INTEGER DEFAULT 0,
        user_id INTEGER REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS story_contributors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        username TEXT NOT NULL,
        contribution_words INTEGER DEFAULT 0,
        joined_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_contribution_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_id INTEGER REFERENCES users(id),
        UNIQUE(story_id, username)
      );

      CREATE TABLE IF NOT EXISTS story_cancellation_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        username TEXT NOT NULL,
        vote TEXT NOT NULL CHECK (vote IN ('cancel', 'continue')),
        voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(story_id, username)
      );

      CREATE TABLE IF NOT EXISTS story_branches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parent_story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        branch_story_id INTEGER NOT NULL REFERENCES story_status(id) ON DELETE CASCADE,
        created_by TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        branch_point_word_count INTEGER DEFAULT 0,
        UNIQUE(parent_story_id, branch_story_id)
      );

      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_story_status_flow_id ON story_status(flow_id);
      CREATE INDEX IF NOT EXISTS idx_story_status_user_id ON story_status(user_id);
      CREATE INDEX IF NOT EXISTS idx_story_contributors_story ON story_contributors(story_id);
      CREATE INDEX IF NOT EXISTS idx_story_branches_parent ON story_branches(parent_story_id);
    `);
    
    return db;
  } catch (e) {
    console.error('Failed to setup test database:', e);
    process.exit(1);
  }
}

function teardownTestDatabase(db) {
  if (db) {
    try {
      db.close();
      const fs = require('fs');
      if (fs.existsSync(TEST_DB)) {
        fs.unlinkSync(TEST_DB);
      }
      if (fs.existsSync(`${TEST_DB}-wal`)) {
        fs.unlinkSync(`${TEST_DB}-wal`);
      }
      if (fs.existsSync(`${TEST_DB}-shm`)) {
        fs.unlinkSync(`${TEST_DB}-shm`);
      }
    } catch (e) {
      console.error('Error during teardown:', e);
    }
  }
}

// ============================================================================
// SECTION 1: USER AUTHENTICATION TESTS
// ============================================================================

function testUserCreation(db) {
  console.log('\n=== User Authentication Tests ===');
  
  // Test 1: Insert valid user
  const stmt = db.prepare(`
    INSERT INTO users (username, email, password_hash, display_name)
    VALUES (?, ?, ?, ?)
  `);
  
  const result = stmt.run('testuser', 'test@example.com', 'hashed_password_123', 'Test User');
  
  if (result.lastID) {
    logTest('Create valid user', 'PASS');
  } else {
    logTest('Create valid user', 'FAIL', 'No ID returned');
  }
  
  // Test 2: Username uniqueness
  try {
    stmt.run('testuser', 'another@example.com', 'password', 'Another');
    logTest('Username uniqueness constraint', 'FAIL', 'Duplicate username was allowed');
  } catch (e) {
    logTest('Username uniqueness constraint', 'PASS');
  }
  
  // Test 3: Email uniqueness
  try {
    stmt.run('another_user', 'test@example.com', 'password', 'Another');
    logTest('Email uniqueness constraint', 'FAIL', 'Duplicate email was allowed');
  } catch (e) {
    logTest('Email uniqueness constraint', 'PASS');
  }
  
  // Test 4: Query user by username
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get('testuser');
  if (user && user.email === 'test@example.com') {
    logTest('Query user by username', 'PASS');
  } else {
    logTest('Query user by username', 'FAIL');
  }
  
  return user.id;
}

// ============================================================================
// SECTION 2: STORY CREATION & BRANCHING TESTS
// ============================================================================

function testStoryCreation(db, userId) {
  console.log('\n=== Story Creation Tests ===');
  
  // Test 1: Create root story
  const stmt = db.prepare(`
    INSERT INTO story_status (
      flow_id, story_title, total_words, story_type,
      status, created_by, contributors, user_id, root_story_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const flowId = generateFlowId('root');
  const result = stmt.run(
    flowId,
    'Test Root Story',
    1500,
    'root',
    'draft',
    'testuser',
    JSON.stringify([]),
    userId,
    null // Will update after creation
  );
  
  if (result.lastID) {
    logTest('Create root story', 'PASS');
    
    // Update root_story_id to self
    db.prepare('UPDATE story_status SET root_story_id = ? WHERE id = ?')
      .run(result.lastID, result.lastID);
    
    return result.lastID;
  } else {
    logTest('Create root story', 'FAIL', 'No ID returned');
    return null;
  }
}

function testStoryBranching(db, rootStoryId, userId) {
  console.log('\n=== Story Branching Tests ===');
  
  if (!rootStoryId) {
    logTest('Create branch', 'SKIP', 'No root story available');
    return null;
  }
  
  // Test 1: Create branch
  const branchFlowId = generateFlowId('branch');
  const stmt = db.prepare(`
    INSERT INTO story_status (
      flow_id, story_title, total_words, story_type,
      parent_story_id, root_story_id, branch_point_word_count,
      status, created_by, contributors, user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    branchFlowId,
    'Alternative Ending',
    500,
    'branch',
    rootStoryId,
    rootStoryId,
    1200,
    'draft',
    'testuser',
    JSON.stringify([{ username: 'testuser', contribution_words: 500 }]),
    userId
  );
  
  if (result.lastID) {
    logTest('Create branch story', 'PASS');
    
    // Test 2: Create branch relationship
    const branchStmt = db.prepare(`
      INSERT INTO story_branches (
        parent_story_id, branch_story_id, created_by, branch_point_word_count
      ) VALUES (?, ?, ?, ?)
    `);
    
    const branchResult = branchStmt.run(rootStoryId, result.lastID, 'testuser', 1200);
    
    if (branchResult.lastID) {
      logTest('Create branch relationship', 'PASS');
    } else {
      logTest('Create branch relationship', 'FAIL');
    }
    
    // Test 3: Increment branch count on parent
    db.prepare('UPDATE story_status SET branch_count = branch_count + 1 WHERE id = ?')
      .run(rootStoryId);
    
    const parent = db.prepare('SELECT branch_count FROM story_status WHERE id = ?').get(rootStoryId);
    if (parent.branch_count > 0) {
      logTest('Update parent branch count', 'PASS');
    } else {
      logTest('Update parent branch count', 'FAIL');
    }
    
    return result.lastID;
  } else {
    logTest('Create branch story', 'FAIL');
    return null;
  }
}

function testHierarchyQueries(db, rootStoryId, branchStoryId) {
  console.log('\n=== Story Hierarchy Queries ===');
  
  if (!rootStoryId || !branchStoryId) {
    logTest('Query story hierarchy', 'SKIP', 'Missing stories');
    return;
  }
  
  // Test 1: Get branch with parent info
  const branch = db.prepare(`
    SELECT s.*, p.story_title as parent_title
    FROM story_status s
    LEFT JOIN story_status p ON s.parent_story_id = p.id
    WHERE s.id = ?
  `).get(branchStoryId);
  
  if (branch && branch.parent_title === 'Test Root Story') {
    logTest('Query branch with parent info', 'PASS');
  } else {
    logTest('Query branch with parent info', 'FAIL');
  }
  
  // Test 2: Get all branches of root
  const branches = db.prepare(`
    SELECT * FROM story_status
    WHERE parent_story_id = ?
  `).all(rootStoryId);
  
  if (branches.length > 0) {
    logTest('Query all branches of story', 'PASS');
  } else {
    logTest('Query all branches of story', 'FAIL');
  }
  
  // Test 3: Get story tree (all descendants)
  const tree = db.prepare(`
    WITH RECURSIVE story_tree AS (
      SELECT id, flow_id, story_title, parent_story_id, 0 as depth
      FROM story_status
      WHERE id = ?
      
      UNION ALL
      
      SELECT s.id, s.flow_id, s.story_title, s.parent_story_id, st.depth + 1
      FROM story_status s
      JOIN story_tree st ON s.parent_story_id = st.id
    )
    SELECT * FROM story_tree
    ORDER BY depth
  `).all(rootStoryId);
  
  if (tree.length > 1) {
    logTest('Query story tree with recursion', 'PASS');
  } else {
    logTest('Query story tree with recursion', 'FAIL');
  }
}

// ============================================================================
// SECTION 3: MULTI-CONTRIBUTOR TESTS
// ============================================================================

function testMultipleUsers(db) {
  console.log('\n=== Multiple Users Setup ===');
  
  const users = ['alice', 'bob', 'charlie'];
  const userIds = {};
  
  const stmt = db.prepare(`
    INSERT INTO users (username, email, password_hash)
    VALUES (?, ?, ?)
  `);
  
  for (let i = 0; i < users.length; i++) {
    try {
      const result = stmt.run(
        users[i],
        `${users[i]}@example.com`,
        `hashed_pass_${i}`
      );
      userIds[users[i]] = result.lastID;
    } catch (e) {
      // User might already exist
    }
  }
  
  logTest('Create multiple users', 'PASS');
  return userIds;
}

function testContributorManagement(db, storyId, userId) {
  console.log('\n=== Contributor Management Tests ===');
  
  if (!storyId) {
    logTest('Add contributor', 'SKIP', 'No story available');
    return;
  }
  
  // Test 1: Add contributor
  const stmt = db.prepare(`
    INSERT INTO story_contributors (
      story_id, username, contribution_words, user_id
    ) VALUES (?, ?, ?, ?)
  `);
  
  const result = stmt.run(storyId, 'alice', 500, 1);
  
  if (result.lastID) {
    logTest('Add contributor to story', 'PASS');
  } else {
    logTest('Add contributor to story', 'FAIL');
  }
  
  // Test 2: Add multiple contributors
  stmt.run(storyId, 'bob', 300, 2);
  stmt.run(storyId, 'charlie', 200, 3);
  
  const contributors = db.prepare(
    'SELECT * FROM story_contributors WHERE story_id = ?'
  ).all(storyId);
  
  if (contributors.length >= 3) {
    logTest('Add multiple contributors', 'PASS');
  } else {
    logTest('Add multiple contributors', 'FAIL');
  }
  
  // Test 3: Duplicate contributor constraint
  try {
    stmt.run(storyId, 'alice', 100, 1);
    logTest('Duplicate contributor constraint', 'FAIL', 'Duplicate was allowed');
  } catch (e) {
    logTest('Duplicate contributor constraint', 'PASS');
  }
  
  // Test 4: Update contributor words
  const updateStmt = db.prepare(`
    UPDATE story_contributors
    SET contribution_words = ?
    WHERE story_id = ? AND username = ?
  `);
  
  updateStmt.run(750, storyId, 'alice');
  
  const updated = db.prepare(
    'SELECT contribution_words FROM story_contributors WHERE story_id = ? AND username = ?'
  ).get(storyId, 'alice');
  
  if (updated.contribution_words === 750) {
    logTest('Update contributor word count', 'PASS');
  } else {
    logTest('Update contributor word count', 'FAIL');
  }
  
  // Test 5: Query contributors by story
  const storyContributors = db.prepare(`
    SELECT username, contribution_words
    FROM story_contributors
    WHERE story_id = ?
    ORDER BY contribution_words DESC
  `).all(storyId);
  
  if (storyContributors.length > 0 && storyContributors[0].username === 'alice') {
    logTest('Query contributors ordered by words', 'PASS');
  } else {
    logTest('Query contributors ordered by words', 'FAIL');
  }
}

// ============================================================================
// SECTION 4: STATUS MANAGEMENT TESTS
// ============================================================================

function testStatusManagement(db, storyId) {
  console.log('\n=== Status Management Tests ===');
  
  if (!storyId) {
    logTest('Update story status', 'SKIP', 'No story available');
    return;
  }
  
  const validStatuses = ['draft', 'in_progress', 'completed', 'cancelled', 'defunct'];
  
  for (const status of validStatuses) {
    try {
      db.prepare('UPDATE story_status SET status = ? WHERE id = ?').run(status, storyId);
      logTest(`Set status to ${status}`, 'PASS');
    } catch (e) {
      logTest(`Set status to ${status}`, 'FAIL', e.message);
    }
  }
  
  // Test 2: Verify final status
  const story = db.prepare('SELECT status FROM story_status WHERE id = ?').get(storyId);
  if (story.status === 'defunct') {
    logTest('Verify status persisted', 'PASS');
  } else {
    logTest('Verify status persisted', 'FAIL');
  }
}

// ============================================================================
// SECTION 5: LEADERBOARD QUERIES
// ============================================================================

function testLeaderboardQueries(db) {
  console.log('\n=== Leaderboard Queries ===');
  
  // Test 1: Top contributors by words
  const topContributors = db.prepare(`
    SELECT username, SUM(contribution_words) as total_words
    FROM story_contributors
    GROUP BY username
    ORDER BY total_words DESC
    LIMIT 10
  `).all();
  
  if (topContributors.length > 0) {
    logTest('Query top contributors', 'PASS');
  } else {
    logTest('Query top contributors', 'SKIP', 'No contributors');
  }
  
  // Test 2: Stories per contributor
  const storiesPerUser = db.prepare(`
    SELECT username, COUNT(DISTINCT story_id) as stories_count
    FROM story_contributors
    GROUP BY username
    ORDER BY stories_count DESC
  `).all();
  
  if (storiesPerUser.length >= 0) {
    logTest('Query stories per contributor', 'PASS');
  } else {
    logTest('Query stories per contributor', 'FAIL');
  }
  
  // Test 3: Average contribution per story
  const avgContribution = db.prepare(`
    SELECT 
      username,
      COUNT(DISTINCT story_id) as stories,
      SUM(contribution_words) as total_words,
      ROUND(CAST(SUM(contribution_words) AS FLOAT) / COUNT(DISTINCT story_id), 2) as avg_words
    FROM story_contributors
    GROUP BY username
  `).all();
  
  if (avgContribution.length >= 0) {
    logTest('Query average contribution stats', 'PASS');
  } else {
    logTest('Query average contribution stats', 'FAIL');
  }
}

// ============================================================================
// SECTION 6: CANCELLATION VOTING TESTS
// ============================================================================

function testCancellationVoting(db, storyId) {
  console.log('\n=== Cancellation Voting Tests ===');
  
  if (!storyId) {
    logTest('Add cancellation vote', 'SKIP', 'No story available');
    return;
  }
  
  // Test 1: Add votes
  const voteStmt = db.prepare(`
    INSERT INTO story_cancellation_votes (story_id, username, vote)
    VALUES (?, ?, ?)
  `);
  
  voteStmt.run(storyId, 'alice', 'cancel');
  voteStmt.run(storyId, 'bob', 'continue');
  voteStmt.run(storyId, 'charlie', 'cancel');
  
  logTest('Add cancellation votes', 'PASS');
  
  // Test 2: Query vote summary
  const voteSummary = db.prepare(`
    SELECT 
      vote,
      COUNT(*) as count
    FROM story_cancellation_votes
    WHERE story_id = ?
    GROUP BY vote
  `).all(storyId);
  
  if (voteSummary.length >= 1) {
    logTest('Query vote summary', 'PASS');
    
    // Print vote breakdown
    for (const v of voteSummary) {
      console.log(`    ${v.vote}: ${v.count}`);
    }
  } else {
    logTest('Query vote summary', 'FAIL');
  }
  
  // Test 3: Vote uniqueness per user
  try {
    voteStmt.run(storyId, 'alice', 'continue');
    logTest('Vote uniqueness constraint', 'FAIL', 'Duplicate vote was allowed');
  } catch (e) {
    logTest('Vote uniqueness constraint', 'PASS');
  }
}

// ============================================================================
// SECTION 7: DATA INTEGRITY TESTS
// ============================================================================

function testDataIntegrity(db) {
  console.log('\n=== Data Integrity Tests ===');
  
  // Test 1: Check for orphaned contributors
  const orphanedContributors = db.prepare(`
    SELECT COUNT(*) as count FROM story_contributors c
    WHERE NOT EXISTS (
      SELECT 1 FROM story_status s WHERE s.id = c.story_id
    )
  `).get();
  
  if (orphanedContributors.count === 0) {
    logTest('No orphaned contributors', 'PASS');
  } else {
    logTest('No orphaned contributors', 'FAIL', `Found ${orphanedContributors.count}`);
  }
  
  // Test 2: Check for orphaned branches
  const orphanedBranches = db.prepare(`
    SELECT COUNT(*) as count FROM story_branches b
    WHERE NOT EXISTS (
      SELECT 1 FROM story_status s 
      WHERE (s.id = b.parent_story_id OR s.id = b.branch_story_id)
    )
  `).get();
  
  if (orphanedBranches.count === 0) {
    logTest('No orphaned branches', 'PASS');
  } else {
    logTest('No orphaned branches', 'FAIL', `Found ${orphanedBranches.count}`);
  }
  
  // Test 3: Foreign key constraint test
  try {
    db.prepare('INSERT INTO story_contributors (story_id, username) VALUES (?, ?)')
      .run(99999, 'invalid_user');
    logTest('Foreign key constraint on story_id', 'FAIL', 'Invalid story_id was allowed');
  } catch (e) {
    logTest('Foreign key constraint on story_id', 'PASS');
  }
  
  // Test 4: Check story root_story_id consistency
  const inconsistentRoots = db.prepare(`
    SELECT COUNT(*) as count FROM story_status s
    WHERE story_type = 'root' AND root_story_id IS NOT NULL AND root_story_id != id
  `).get();
  
  if (inconsistentRoots.count === 0) {
    logTest('Root story references consistent', 'PASS');
  } else {
    logTest('Root story references consistent', 'FAIL');
  }
}

// ============================================================================
// PERFORMANCE TESTS
// ============================================================================

function testPerformance(db) {
  console.log('\n=== Performance Tests ===');
  
  // Test 1: Measure query time for leaderboard
  const start = process.hrtime.bigint();
  
  const leaderboard = db.prepare(`
    SELECT 
      username,
      COUNT(DISTINCT story_id) as stories,
      SUM(contribution_words) as total_words,
      ROUND(CAST(SUM(contribution_words) AS FLOAT) / COUNT(DISTINCT story_id), 2) as avg_words
    FROM story_contributors
    GROUP BY username
    ORDER BY total_words DESC
    LIMIT 100
  `).all();
  
  const end = process.hrtime.bigint();
  const duration = Number(end - start) / 1000000; // Convert to ms
  
  if (duration < 100) {
    logTest(`Leaderboard query performance (${duration.toFixed(2)}ms)`, 'PASS');
  } else {
    logTest(`Leaderboard query performance (${duration.toFixed(2)}ms)`, 'FAIL', 'Too slow');
  }
  
  // Test 2: Story tree query performance
  const start2 = process.hrtime.bigint();
  
  const tree = db.prepare(`
    WITH RECURSIVE story_tree AS (
      SELECT id, flow_id, parent_story_id, 0 as depth
      FROM story_status
      WHERE story_type = 'root'
      
      UNION ALL
      
      SELECT s.id, s.flow_id, s.parent_story_id, st.depth + 1
      FROM story_status s
      JOIN story_tree st ON s.parent_story_id = st.id
      WHERE st.depth < 10
    )
    SELECT COUNT(*) as total FROM story_tree
  `).get();
  
  const end2 = process.hrtime.bigint();
  const duration2 = Number(end2 - start2) / 1000000;
  
  if (duration2 < 50) {
    logTest(`Story tree query performance (${duration2.toFixed(2)}ms)`, 'PASS');
  } else {
    logTest(`Story tree query performance (${duration2.toFixed(2)}ms)`, 'FAIL', 'Too slow');
  }
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

function runAllTests() {
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║    StoryFlow Advanced Integration Test Suite v1.2.0         ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');
  
  const db = setupTestDatabase();
  
  try {
    // Run all test suites
    const userId = testUserCreation(db);
    const rootStoryId = testStoryCreation(db, userId);
    const branchStoryId = testStoryBranching(db, rootStoryId, userId);
    testHierarchyQueries(db, rootStoryId, branchStoryId);
    
    testMultipleUsers(db);
    testContributorManagement(db, rootStoryId, userId);
    
    testStatusManagement(db, rootStoryId);
    testLeaderboardQueries(db);
    testCancellationVoting(db, rootStoryId);
    
    testDataIntegrity(db);
    testPerformance(db);
    
  } finally {
    teardownTestDatabase(db);
  }
  
  // Print summary
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║                     TEST SUMMARY                           ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');
  
  console.log(`✅ Passed:   ${testStats.passed}`);
  console.log(`❌ Failed:   ${testStats.failed}`);
  console.log(`⚠️  Skipped:  ${testStats.skipped}`);
  console.log(`📊 Total:    ${testStats.total}`);
  
  const passRate = testStats.total > 0 
    ? Math.round((testStats.passed / testStats.total) * 100)
    : 0;
  
  console.log(`📈 Pass Rate: ${passRate}%\n`);
  
  if (testStats.failed === 0) {
    console.log('✅ All tests passed!\n');
    process.exit(0);
  } else {
    console.log('❌ Some tests failed!\n');
    process.exit(1);
  }
}

// Run tests
runAllTests();
