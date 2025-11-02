import 'dotenv/config';
import express from 'express';
import path from 'path';
import pako from 'pako';
import { v4 as uuidv4 } from 'uuid';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import DatabaseService from './database.js';
import StorageService from './storage.js';
import AuthService from './auth-service.js';
import { requireAuth, optionalAuth } from './auth-middleware.js';
import { swaggerOptions } from './swagger.js';

const app = express();
const port = process.env.PORT || 3000;

// Initialize services
const dbService = new DatabaseService();
const storageService = new StorageService();
const authService = new AuthService(dbService.db);

// Initialize Swagger
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Log initialization info
console.log('=================================');
console.log('StoryFlow Backend Configuration');
console.log('=================================');
console.log('Environment:', process.env.NODE_ENV || 'development');
console.log('Database:', dbService.dbType);
console.log('Storage:', storageService.getStorageInfo());
console.log('=================================');

// Middleware to parse JSON
app.use(express.json());

// CORS middleware for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
  next();
});

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'StoryFlow API Documentation'
}));

// Swagger JSON endpoint
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// ========================================================================
// AUTHENTICATION ENDPOINTS
// ========================================================================

/**
 * POST /api/auth/register - Register a new user
 */
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, displayName } = req.body;
    
    const result = await authService.register({
      username,
      email,
      password,
      displayName
    });
    
    res.status(201).json(result);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/auth/login - Login user
 */
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const result = await authService.login(username, password);
    
    res.json(result);
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ error: error.message });
  }
});

/**
 * GET /api/auth/me - Get current user (requires auth)
 */
app.get('/api/auth/me', requireAuth(authService), (req, res) => {
  try {
    const user = authService.getUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

/**
 * POST /api/auth/logout - Logout user (client-side handles token removal)
 */
app.post('/api/auth/logout', requireAuth(authService), (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

/**
 * PUT /api/auth/profile - Update user profile
 */
app.put('/api/auth/profile', requireAuth(authService), async (req, res) => {
  try {
    const { displayName, avatarUrl } = req.body;
    
    const user = authService.updateProfile(req.user.id, {
      displayName,
      avatarUrl
    });
    
    res.json({ user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ========================================================================
// STORY ENDPOINTS
// ========================================================================

// API routes
app.get('/api', (req, res) => {
  res.json({ message: 'Hello from StoryFlow API' });
});

// Submit story endpoint
app.post('/api/submit-story', async (req, res) => {
  try {
    const { title, content, username, wordCount } = req.body;
    
    // Validation
    if (!title || !content || !username) {
      return res.status(400).json({ error: 'Title, content, and username are required' });
    }
    
    if (wordCount < 1000 || wordCount > 5000) {
      return res.status(400).json({ error: 'Word count must be between 1000 and 5000' });
    }
    
    // Use provided flowId if present (client may send canonical flow id), otherwise generate one
    const flowId = req.body.flowId || uuidv4();

    // Compress content using pako (gzip compression)
    const compressed = pako.gzip(content);

    // Store compressed content using storage service (idempotent for same flowId)
    await storageService.storeStory(flowId, compressed);

    // Insert or return existing metadata into database. insertMetadata is idempotent for same flowId.
    const metadata = await dbService.insertMetadata({
      username,
      title,
      totalWords: wordCount,
      flowId,
    });
    // Ensure story_status and contributor records are created/updated
    try {
      await dbService.ensureStoryStatusFromMetadata(flowId, title, username, wordCount);
    } catch (e) {
      console.error('Failed to ensure story_status for submitted story:', e);
    }

    res.json({
      success: true,
      flowId: flowId,
      id: metadata.id,
    });
    
  } catch (error) {
    console.error('Error submitting story:', error);
    res.status(500).json({ error: 'Failed to submit story' });
  }
});

// Get story by flow_id
app.get('/api/story/:flowId', async (req, res) => {
  try {
    const { flowId } = req.params;
    
    // Get metadata from database
    const metadata = await dbService.getStoryByFlowId(flowId);
    
    if (!metadata) {
      return res.status(404).json({ error: 'Story not found' });
    }
    
    // Get contributors for this story
    const contributors = await dbService.getStoryContributors(metadata.id);
    
    // Get compressed content from storage (if it exists)
    let content = '';
    try {
      const compressed = await storageService.retrieveStory(flowId);
      content = pako.ungzip(compressed, { to: 'string' });
    } catch (error) {
      // Content doesn't exist yet - this is normal for new/draft stories
      // Return empty string (no logging needed)
    }
    
    res.json({
      metadata: {
        ...metadata,
        contributors: contributors // Add contributors array
      },
      content
    });
    
  } catch (error) {
    console.error('Error retrieving story:', error);
    res.status(500).json({ error: 'Failed to retrieve story' });
  }
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const stats = await dbService.getStats();
    const storageInfo = storageService.getStorageInfo();

    res.json({
      status: 'healthy',
      environment: process.env.NODE_ENV || 'development',
      database: stats,
      storage: storageInfo,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message,
    });
  }
});

// Get story status counts
app.get('/api/story-status/counts', async (req, res) => {
  try {
    const counts = await dbService.getStoryStatusCounts();
    res.json(counts);
  } catch (error) {
    console.error('Error getting story status counts:', error);
    res.status(500).json({ error: 'Failed to get story status counts' });
  }
});

// Get stories by status
app.get('/api/story-status/:status', async (req, res) => {
  try {
    const { status } = req.params;
    const limit = parseInt(req.query.limit) || 20;

    const stories = await dbService.getStoriesByStatus(status, limit);
    res.json(stories);
  } catch (error) {
    console.error('Error getting stories by status:', error);
    res.status(500).json({ error: 'Failed to get stories by status' });
  }
});

// Get contributor statistics
app.get('/api/contributors/stats', async (req, res) => {
  try {
    const contributors = await dbService.getContributorStats();
    res.json(contributors);
  } catch (error) {
    console.error('Error getting contributor stats:', error);
    res.status(500).json({ error: 'Failed to get contributor stats' });
  }
});

// Update story status
app.put('/api/story-status/:flowId', async (req, res) => {
  try {
    const { flowId } = req.params;
    const { status, ...updates } = req.body;

    await dbService.updateStoryStatus(flowId, status, updates);
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating story status:', error);
    res.status(500).json({ error: 'Failed to update story status' });
  }
});

// Get dashboard summary data
app.get('/api/dashboard/summary', async (req, res) => {
  try {
    // Get total stories from flow_metadata (unique stories written)
    const totalStories = await dbService.getTotalStoriesCount();

    // Get total words from flow_metadata
    const totalWords = await dbService.getTotalWordsFromMetadata();

    // Get story status counts
    const statusCounts = await dbService.getStoryStatusCounts();

    // Calculate completed stories that achieved 50k words
    const completedStoriesOver50k = await dbService.getCompletedStoriesOver50k();

    // Calculate percentage of stories completed and achieved 50k words
    const completionPercentage = totalStories > 0 ?
      Number(((completedStoriesOver50k / totalStories) * 100).toFixed(2)) : 0;

    // Get active texts count (in_progress status)
    const activeTextsCount = statusCounts.in_progress || 0;

    // Get contributor stats for top users
    const contributors = await dbService.getContributorStats();
    const topUsers = contributors
      .sort((a, b) => b.total_words - a.total_words)
      .slice(0, 5)
      .map(contributor => ({
        id: contributor.username,
        name: contributor.username,
        handle: `@${contributor.username.toLowerCase()}`,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${contributor.username}`,
        total_words: contributor.total_words,
    pct_of_target: Number(((contributor.total_words / 50000) * 100).toFixed(2)),
        active_texts_count: contributor.stories_contributed,
        last_7_day_words: 0, // TODO: implement
        status: contributor.total_words >= 50000 ? 'ahead' : 'on_track'
      }));

    const summary = {
      project: {
        id: 1,
        name: "StoryFlow Collective",
        target_words: 50000,
      },
      total_stories: totalStories,
      total_words: totalWords,
      completion_percentage: completionPercentage,
      active_texts_count: activeTextsCount,
      total_contributors: contributors.length,
      top_users: topUsers,
      pct_of_target: Number((totalWords > 0 ? Math.min((totalWords / 50000) * 100, 100) : 0).toFixed(2))
    };

    res.json(summary);
  } catch (error) {
    console.error('Error getting dashboard summary:', error);
    res.status(500).json({ error: 'Failed to get dashboard summary' });
  }
});

/**
 * GET /api/texts - Get texts with contributors for dashboard
 * Query params: status, limit, offset
 */
app.get('/api/texts', async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    
    // Get stories by status
    const stories = await dbService.getStoriesByStatus(status, parseInt(limit), parseInt(offset));
    
    // Get total count for pagination
    const totalCount = await dbService.getStoriesCountByStatus(status);
    
    // Format stories as texts with contributors
    const texts = await Promise.all(stories.map(async (story) => {
      const contributors = await dbService.getStoryContributors(story.id);
      
      // Format contributors for frontend
      const formattedContributors = contributors.map(contrib => ({
        user_id: contrib.username,
        name: contrib.username,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${contrib.username}`,
        words: contrib.contribution_words,
        pct_of_text: story.total_words > 0 ? Math.round((contrib.contribution_words / story.total_words) * 100) : 0
      }));
      
      return {
        id: story.id,
        title: story.story_title,
        words_count: story.total_words,
        pct_of_target: Number(((story.total_words / 50000) * 100).toFixed(2)),
        updated_at: story.last_updated_timestamp,
        status: story.status,
        contributors: formattedContributors,
        excerpt: `Story with ${story.total_words} words by ${formattedContributors.map(c => c.name).join(', ')}`
      };
    }));
    
    res.json({
      texts,
      total: totalCount,
      hasMore: offset + limit < totalCount
    });
    
  } catch (error) {
    console.error('Error getting texts:', error);
    res.status(500).json({ error: 'Failed to get texts' });
  }
});

// ========================================================================
// STORY BRANCHING ENDPOINTS
// ========================================================================

/**
 * GET /api/stories - List all stories (roots and branches)
 * Query params: status, limit, offset
 */
app.get('/api/stories', async (req, res) => {
  try {
    const { status, limit, offset } = req.query;
    const stories = await dbService.getAllStories({
      status,
      limit: limit ? parseInt(limit) : 50,
      offset: offset ? parseInt(offset) : 0
    });
    
    res.json({ stories });
  } catch (error) {
    console.error('Error fetching stories:', error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

/**
 * POST /api/stories - Create a new root story
 * Body: { story_title, created_by, username, total_words }
 */
app.post('/api/stories', async (req, res) => {
  try {
    const { story_title, created_by, username, total_words = 0 } = req.body;
    
    if (!story_title) {
      return res.status(400).json({ error: 'story_title is required' });
    }
    
    // Generate unique flow_id
    const flow_id = uuidv4();
    
    // Create flow_metadata entry first
    await dbService.insertMetadata({
      created_by: created_by || username,
      title: story_title,
      totalWords: total_words,
      flowId: flow_id,
      user_id: null
    });
    
    // Create root story with actual word count
    const story = await dbService.createRootStory({
      flow_id,
      story_title,
      created_by,
      total_words: total_words,
      contributors: [{ username: created_by || username, contribution_words: total_words }]
    });
    
    // Add contributor with actual word count
    await dbService.addContributor(story.id, created_by || username, total_words);
    
    res.json({ 
      success: true, 
      story,
      flow_id 
    });
  } catch (error) {
    console.error('Error creating root story:', error);
    res.status(500).json({ error: 'Failed to create story' });
  }
});

/**
 * GET /api/stories/:id - Get story by ID
 */
app.get('/api/stories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const story = await dbService.getStoryById(parseInt(id));
    
    if (!story) {
      return res.status(404).json({ error: 'Story not found' });
    }
    
    res.json({ story });
  } catch (error) {
    console.error('Error fetching story:', error);
    res.status(500).json({ error: 'Failed to fetch story' });
  }
});

/**
 * POST /api/stories/:id/branch - Create a branch from existing story
 * Body: { story_title, created_by, username }
 */
app.post('/api/stories/:id/branch', async (req, res) => {
  try {
    const { id } = req.params;
  const { story_title, created_by, username } = req.body;
  // Ensure we have a creator for the new branch; fall back to username if created_by not provided
  const branchCreator = created_by || username || 'Anonymous';
    
    if (!story_title || !created_by) {
      return res.status(400).json({ error: 'story_title and created_by are required' });
    }
    
    // Get parent story to validate it has content
    const parentStory = await dbService.getStoryById(parseInt(id));
    if (!parentStory) {
      return res.status(404).json({ error: 'Parent story not found' });
    }
    
    // Validate parent has content and is published
    if (parentStory.total_words === 0) {
      return res.status(400).json({ error: 'Cannot branch from a story with no content. Please wait for the author to save some content first.' });
    }
    
    if (parentStory.status === 'draft') {
      return res.status(400).json({ error: 'Cannot branch from a draft story. Only published stories can be branched.' });
    }
    
    // Generate unique flow_id for branch
    const flow_id = uuidv4();
    
    // Create branch
    const branch = await dbService.createStoryBranch({
      parent_story_id: parseInt(id),
      flow_id,
      story_title,
      created_by: branchCreator
    });

    // Add contributor (use resolved creator)
    await dbService.addContributor(branch.id, branchCreator);
    
    // Copy parent story content to branch (we already validated parent has content)
    try {
      const parentContent = await storageService.retrieveStory(parentStory.flow_id);
      await storageService.storeStory(flow_id, parentContent);
    } catch (error) {
      console.error('Error copying parent story content:', error);
      // If copy fails, return error since we validated parent should have content
      return res.status(500).json({ error: 'Failed to copy parent story content' });
    }
    
    res.json({ 
      success: true, 
      branch,
      flow_id,
      parent_flow_id: parentStory?.flow_id
    });
  } catch (error) {
    console.error('Error creating branch:', error);
    res.status(500).json({ error: 'Failed to create branch' });
  }
});

/**
 * GET /api/stories/:id/branches - Get all branches of a story
 */
app.get('/api/stories/:id/branches', async (req, res) => {
  try {
    const { id } = req.params;
    const branches = await dbService.getStoryBranches(parseInt(id));
    
    res.json({ branches });
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ error: 'Failed to fetch branches' });
  }
});

/**
 * GET /api/stories/:id/contributors - Get all contributors for a story
 */
app.get('/api/stories/:id/contributors', async (req, res) => {
  try {
    const { id } = req.params;
    const contributors = await dbService.getStoryContributors(parseInt(id));
    
    res.json({ contributors });
  } catch (error) {
    console.error('Error fetching contributors:', error);
    res.status(500).json({ error: 'Failed to fetch contributors' });
  }
});

/**
 * POST /api/stories/:id/contributors - Add contributor to story
 * Body: { username }
 */
app.post('/api/stories/:id/contributors', async (req, res) => {
  try {
    const { id } = req.params;
    const { username } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'username is required' });
    }
    
    await dbService.addContributor(parseInt(id), username);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error adding contributor:', error);
    res.status(500).json({ error: 'Failed to add contributor' });
  }
});

/**
 * POST /api/stories/:id/cancel-vote - Vote to cancel a story
 * Body: { username, vote } - vote: 'cancel' or 'continue'
 */
app.post('/api/stories/:id/cancel-vote', async (req, res) => {
  try {
    const { id } = req.params;
    const { username, vote } = req.body;
    
    if (!username || !vote) {
      return res.status(400).json({ error: 'username and vote are required' });
    }
    
    if (!['cancel', 'continue'].includes(vote)) {
      return res.status(400).json({ error: 'vote must be either "cancel" or "continue"' });
    }
    
    const result = await dbService.voteStoryCancel(parseInt(id), username, vote);
    
    res.json(result);
  } catch (error) {
    console.error('Error voting to cancel story:', error);
    res.status(500).json({ error: 'Failed to vote' });
  }
});

/**
 * POST /api/stories/:id/promote - Promote branch to root story
 */
app.post('/api/stories/:id/promote', async (req, res) => {
  try {
    const { id } = req.params;
    
    const story = await dbService.promoteBranchToRoot(parseInt(id));
    
    res.json({ success: true, story });
  } catch (error) {
    console.error('Error promoting branch:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/stories/:id/tree - Get story tree (root + all branches)
 */
app.get('/api/stories/:id/tree', async (req, res) => {
  try {
    const { id } = req.params;
    const tree = await dbService.getStoryTree(parseInt(id));
    
    if (!tree) {
      return res.status(404).json({ error: 'Story not found' });
    }
    
    res.json({ tree });
  } catch (error) {
    console.error('Error fetching story tree:', error);
    res.status(500).json({ error: 'Failed to fetch story tree' });
  }
});

/**
 * POST /api/stories/:flowId/draft - Save story as draft
 */
app.post('/api/stories/:flowId/draft', async (req, res) => {
  try {
    const { flowId } = req.params;
    const { title, content, wordCount, username, append } = req.body;
    
    // Validation
    if (!title || !content || !username) {
      return res.status(400).json({ error: 'Title, content, and username are required' });
    }
    
    // Check if user can edit this draft
    const canEdit = await dbService.canEditDraft(flowId, username);
    if (!canEdit) {
      return res.status(403).json({ error: 'You can only edit your own drafts' });
    }
    
    // If append mode, get existing content and combine
    let finalContent = content;
    if (append) {
      try {
        const existingCompressed = await storageService.retrieveStory(flowId);
        const existingContent = pako.ungzip(existingCompressed, { to: 'string' });
        finalContent = existingContent + ' ' + content;
      } catch (error) {
        // No existing content, use new content
        console.log('No existing content, using new content only');
      }
    }
    
    // Compress content using pako (gzip compression)
    const compressed = pako.gzip(finalContent);
    
    // Store compressed content using storage service
    await storageService.storeStory(flowId, compressed);
    
    // Calculate actual word count from final content
    const actualWordCount = finalContent.trim().split(/\s+/).length;
    
    // Save draft metadata with actual word count
    const story = await dbService.saveDraft(flowId, {
      title,
      content: finalContent,
      wordCount: actualWordCount,
      username
    });
    
    res.json({
      success: true,
      story
    });
    
  } catch (error) {
    console.error('Error saving draft:', error);
    res.status(500).json({ error: 'Failed to save draft' });
  }
});

/**
 * POST /api/stories/:flowId/publish - Publish draft to in_progress
 */
app.post('/api/stories/:flowId/publish', async (req, res) => {
  try {
    const { flowId } = req.params;
    const { username } = req.body;
    
    // Check if user can edit this draft
    const canEdit = await dbService.canEditDraft(flowId, username);
    if (!canEdit) {
      return res.status(403).json({ error: 'You can only publish your own drafts' });
    }
    
    // If the client sent content with the publish request, store it first
    // This allows publishing directly from the editor without a prior save
    if (req.body.content) {
      const { content, title } = req.body;
      // If append flag provided, merge with existing stored content
      let finalContent = content;
      if (req.body.append) {
        try {
          const existingCompressed = await storageService.retrieveStory(flowId);
          const pako = await import('pako');
          const existingContent = pako.ungzip(existingCompressed, { to: 'string' });
          finalContent = existingContent + ' ' + content;
        } catch (error) {
          // No existing content, use new content only
          console.log('No existing content when publishing, using provided content');
        }
      }

      // Compress and store
      try {
        const pako = await import('pako');
        const compressed = pako.gzip(finalContent);
        await storageService.storeStory(flowId, compressed);

        // Calculate actual word count
        const actualWordCount = finalContent.trim().length ? finalContent.trim().split(/\s+/).length : 0;

        // Save draft metadata (ensures story_status and contributors are updated)
        await dbService.saveDraft(flowId, {
          title: title || (req.body.title || ''),
          content: finalContent,
          wordCount: actualWordCount,
          username
        });
      } catch (err) {
        console.error('Failed to store content during publish:', err);
        return res.status(500).json({ error: 'Failed to store story content before publishing' });
      }
    }

    // Publish draft (update story_status)
    const story = await dbService.publishDraft(flowId);

    // Retrieve latest metadata and stored content to update flow_metadata
    const metadata = await dbService.getMetadata(flowId);
    let totalWords = metadata && metadata.total_words;
    try {
      const compressed = await storageService.retrieveStory(flowId);
      const pako = await import('pako');
      const content = pako.ungzip(compressed, { to: 'string' });
      totalWords = content.trim().length ? content.trim().split(/\s+/).length : 0;
    } catch (e) {
      // fallback: use metadata total_words
    }

    // Update flow_metadata: mark published and set totals
    await dbService.updateMetadata(flowId, {
      is_published: 1,
      total_words: totalWords,
    });

    res.json({
      success: true,
      story
    });
    
  } catch (error) {
    console.error('Error publishing draft:', error);
    res.status(500).json({ error: 'Failed to publish draft' });
  }
});

/**
 * GET /api/stories/:flowId/can-edit - Check if user can edit draft
 */
app.get('/api/stories/:flowId/can-edit', async (req, res) => {
  try {
    const { flowId } = req.params;
    const { username } = req.query;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }
    
    const canEdit = await dbService.canEditDraft(flowId, username);
    
    res.json({
      can_edit: canEdit
    });
    
  } catch (error) {
    console.error('Error checking edit permissions:', error);
    res.status(500).json({ error: 'Failed to check edit permissions' });
  }
});

/**
 * DELETE /api/stories/:id - Delete an unpublished story (draft only)
 * Query params: username - User requesting deletion (must be creator)
 */
app.delete('/api/stories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { username } = req.query;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }
    
    // Get story to validate permissions and status
    const story = await dbService.getStoryById(parseInt(id));
    if (!story) {
      return res.status(404).json({ error: 'Story not found' });
    }
    
    // Only allow deletion by creator
    if (story.created_by !== username) {
      return res.status(403).json({ error: 'Only the story creator can delete it' });
    }
    
    // Only allow deletion of draft stories (not published)
    if (story.status !== 'draft') {
      return res.status(400).json({ 
        error: `Cannot delete ${story.status} stories. Only draft stories can be deleted.` 
      });
    }
    
    // Delete the story content from storage
    try {
      await storageService.deleteStory(story.flow_id);
    } catch (error) {
      console.warn('Failed to delete story content:', error);
      // Continue with database deletion even if file deletion fails
    }
    
    // Delete from database
    await dbService.deleteStory(parseInt(id));
    
    res.json({ 
      success: true, 
      message: 'Story deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting story:', error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
});

// ========================================================================
// BOOKMARKS ENDPOINTS (v2.0)
// ========================================================================

/**
 * POST /api/bookmarks - Create or update a bookmark
 */
app.post('/api/bookmarks', requireAuth(authService), async (req, res) => {
  try {
    const { story_id, position_percentage } = req.body;
    const userId = req.user.id;
    
    if (!story_id) {
      return res.status(400).json({ error: 'story_id is required' });
    }
    
    const bookmark = await dbService.createBookmark(
      userId, 
      story_id, 
      position_percentage || 0
    );
    
    res.json(bookmark);
  } catch (error) {
    console.error('Error creating bookmark:', error);
    res.status(500).json({ error: 'Failed to create bookmark' });
  }
});

/**
 * GET /api/bookmarks - Get all bookmarks for the current user
 */
app.get('/api/bookmarks', requireAuth(authService), async (req, res) => {
  try {
    const userId = req.user.id;
    const bookmarks = await dbService.getUserBookmarks(userId);
    res.json(bookmarks);
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    res.status(500).json({ error: 'Failed to fetch bookmarks' });
  }
});

/**
 * DELETE /api/bookmarks/:storyId - Delete a bookmark
 */
app.delete('/api/bookmarks/:storyId', requireAuth(authService), async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.id;
    
    await dbService.deleteBookmark(userId, parseInt(storyId));
    res.json({ success: true, message: 'Bookmark deleted' });
  } catch (error) {
    console.error('Error deleting bookmark:', error);
    res.status(500).json({ error: 'Failed to delete bookmark' });
  }
});

// ========================================================================
// READING PROGRESS ENDPOINTS (v2.0)
// ========================================================================

/**
 * POST /api/reading-progress - Update reading progress
 */
app.post('/api/reading-progress', requireAuth(authService), async (req, res) => {
  try {
    const { story_id, last_position, is_completed } = req.body;
    const userId = req.user.id;
    
    if (!story_id || last_position === undefined) {
      return res.status(400).json({ error: 'story_id and last_position are required' });
    }
    
    const progress = await dbService.updateReadingProgress(
      userId,
      story_id,
      last_position,
      is_completed || false
    );
    
    res.json(progress);
  } catch (error) {
    console.error('Error updating reading progress:', error);
    res.status(500).json({ error: 'Failed to update reading progress' });
  }
});

/**
 * GET /api/reading-progress/:storyId - Get reading progress for a specific story
 */
app.get('/api/reading-progress/:storyId', requireAuth(authService), async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.id;
    
    const progress = await dbService.getReadingProgress(userId, parseInt(storyId));
    res.json(progress || { last_position: 0, is_completed: false });
  } catch (error) {
    console.error('Error fetching reading progress:', error);
    res.status(500).json({ error: 'Failed to fetch reading progress' });
  }
});

/**
 * GET /api/reading-progress - Get all reading progress for current user
 */
app.get('/api/reading-progress', requireAuth(authService), async (req, res) => {
  try {
    const userId = req.user.id;
    const progress = await dbService.getUserReadingProgress(userId);
    res.json(progress);
  } catch (error) {
    console.error('Error fetching user reading progress:', error);
    res.status(500).json({ error: 'Failed to fetch reading progress' });
  }
});

// ========================================================================
// STORY TAGS ENDPOINTS (v2.0)
// ========================================================================

/**
 * POST /api/stories/:id/tags - Add a tag to a story
 */
app.post('/api/stories/:id/tags', requireAuth(authService), async (req, res) => {
  try {
    const { id } = req.params;
    const { tag } = req.body;
    
    if (!tag || typeof tag !== 'string' || tag.trim().length === 0) {
      return res.status(400).json({ error: 'Valid tag is required' });
    }
    
    const result = await dbService.addStoryTag(parseInt(id), tag.trim());
    res.json(result || { message: 'Tag already exists' });
  } catch (error) {
    console.error('Error adding story tag:', error);
    res.status(500).json({ error: 'Failed to add tag' });
  }
});

/**
 * GET /api/stories/:id/tags - Get all tags for a story
 */
app.get('/api/stories/:id/tags', async (req, res) => {
  try {
    const { id } = req.params;
    const tags = await dbService.getStoryTags(parseInt(id));
    res.json(tags);
  } catch (error) {
    console.error('Error fetching story tags:', error);
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
});

/**
 * DELETE /api/stories/:id/tags/:tag - Remove a tag from a story
 */
app.delete('/api/stories/:id/tags/:tag', requireAuth(authService), async (req, res) => {
  try {
    const { id, tag } = req.params;
    await dbService.deleteStoryTag(parseInt(id), tag);
    res.json({ success: true, message: 'Tag removed' });
  } catch (error) {
    console.error('Error deleting story tag:', error);
    res.status(500).json({ error: 'Failed to delete tag' });
  }
});

/**
 * GET /api/tags/search - Search stories by tag
 */
app.get('/api/tags/search', async (req, res) => {
  try {
    const { tag, limit = 20 } = req.query;
    
    if (!tag) {
      return res.status(400).json({ error: 'tag parameter is required' });
    }
    
    const stories = await dbService.searchStoriesByTag(tag, parseInt(limit));
    res.json(stories);
  } catch (error) {
    console.error('Error searching by tag:', error);
    res.status(500).json({ error: 'Failed to search by tag' });
  }
});

// ========================================================================
// STORY METRICS ENDPOINTS (v2.0)
// ========================================================================

/**
 * GET /api/stories/:id/metrics - Get story metrics
 */
app.get('/api/stories/:id/metrics', async (req, res) => {
  try {
    const { id } = req.params;
    const metrics = await dbService.getStoryMetrics(parseInt(id));
    res.json(metrics);
  } catch (error) {
    console.error('Error fetching story metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

/**
 * POST /api/stories/:id/metrics/read - Increment story reads
 */
app.post('/api/stories/:id/metrics/read', optionalAuth(authService), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || null;
    
    const metrics = await dbService.incrementStoryReads(parseInt(id), userId);
    res.json(metrics);
  } catch (error) {
    console.error('Error incrementing story reads:', error);
    res.status(500).json({ error: 'Failed to increment reads' });
  }
});

/**
 * POST /api/stories/:id/metrics/like - Increment story likes
 */
app.post('/api/stories/:id/metrics/like', requireAuth(authService), async (req, res) => {
  try {
    const { id } = req.params;
    const metrics = await dbService.incrementStoryLikes(parseInt(id));
    res.json(metrics);
  } catch (error) {
    console.error('Error incrementing story likes:', error);
    res.status(500).json({ error: 'Failed to increment likes' });
  }
});

/**
 * PATCH /api/stories/:id/metrics - Update story metrics
 */
app.patch('/api/stories/:id/metrics', requireAuth(authService), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Validate that only metric fields are being updated
    const allowedFields = ['reads', 'likes', 'forks', 'comments', 'avg_read_time', 'unique_readers'];
    const invalidFields = Object.keys(updates).filter(k => !allowedFields.includes(k));
    
    if (invalidFields.length > 0) {
      return res.status(400).json({ error: `Invalid fields: ${invalidFields.join(', ')}` });
    }
    
    const metrics = await dbService.updateStoryMetrics(parseInt(id), updates);
    res.json(metrics);
  } catch (error) {
    console.error('Error updating story metrics:', error);
    res.status(500).json({ error: 'Failed to update metrics' });
  }
});

/**
 * POST /api/maintenance/mark-defunct - Mark inactive stories as defunct
 */
app.post('/api/maintenance/mark-defunct', async (req, res) => {
  try {
    const count = await dbService.markDefunctStories();
    
    res.json({ success: true, marked_defunct: count });
  } catch (error) {
    console.error('Error marking defunct stories:', error);
    res.status(500).json({ error: 'Failed to mark defunct stories' });
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing database connections...');
  dbService.close();
  process.exit(0);
});

// Run optional automatic migrations (only for sqlite and unless AUTO_MIGRATE is set to 'false')
(async () => {
  try {
    if (dbService.dbType === 'sqlite' && process.env.AUTO_MIGRATE !== 'false') {
      // Check if story_status table exists / has rows
      let needStoryStatus = false;
      try {
        const row = dbService.db.prepare('SELECT COUNT(*) as count FROM story_status').get();
        if (!row || row.count === 0) needStoryStatus = true;
      } catch (e) {
        needStoryStatus = true;
      }

      if (needStoryStatus) {
        console.log('Auto-migration: running migrateToStoryStatus (populating story_status)...');
        await dbService.migrateToStoryStatus();
      }

      // Check story_contributors
      let needBranching = false;
      try {
        const row2 = dbService.db.prepare('SELECT COUNT(*) as count FROM story_contributors').get();
        if (!row2 || row2.count === 0) needBranching = true;
      } catch (e) {
        needBranching = true;
      }

      if (needBranching) {
        console.log('Auto-migration: running migrateToBranching (creating story_contributors and branching tables)...');
        await dbService.migrateToBranching();
      }
    }
  } catch (err) {
    console.error('Auto-migration failed:', err);
    // Continue starting server even if migrations fail; admin can run manually
  }

  app.listen(port, () => {
    console.log(`StoryFlow server running on port ${port}`);
  });
})();