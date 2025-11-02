/**
 * StoryFlow API - Swagger/OpenAPI 3.0 Specification
 * Version: 2.0.0
 * Last Updated: November 2, 2025
 */

export const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'StoryFlow API',
    version: '2.0.0',
    description: 'Collaborative story-writing platform with branching narratives',
    contact: {
      name: 'StoryFlow Support',
      email: 'support@storyflow.app'
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server'
    },
    {
      url: 'https://api.storyflow.app',
      description: 'Production server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          username: { type: 'string' },
          email: { type: 'string', format: 'email' },
          display_name: { type: 'string' },
          avatar_url: { type: 'string', format: 'uri' },
          bio: { type: 'string' },
          role: { type: 'string', enum: ['user', 'moderator', 'admin'] },
          created_at: { type: 'string', format: 'date-time' },
          last_login: { type: 'string', format: 'date-time' },
          is_active: { type: 'boolean' }
        }
      },
      Story: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          flow_id: { type: 'string' },
          story_title: { type: 'string' },
          story_summary: { type: 'string' },
          total_words: { type: 'integer' },
          story_type: { type: 'string', enum: ['root', 'branch'] },
          parent_story_id: { type: 'integer', nullable: true },
          root_story_id: { type: 'integer', nullable: true },
          branch_point_word_count: { type: 'integer' },
          total_branches: { type: 'integer' },
          status: { type: 'string', enum: ['draft', 'in_progress', 'completed', 'cancelled', 'defunct'] },
          created_by: { type: 'string' },
          user_id: { type: 'integer' },
          popularity_score: { type: 'number', format: 'float' },
          is_locked: { type: 'boolean' },
          compressed_location: { type: 'string' },
          created_timestamp: { type: 'string', format: 'date-time' },
          last_updated_timestamp: { type: 'string', format: 'date-time' },
          completed_date: { type: 'string', format: 'date-time', nullable: true }
        }
      },
      Bookmark: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          user_id: { type: 'integer' },
          story_id: { type: 'integer' },
          position_percentage: { type: 'number', format: 'float' },
          created_at: { type: 'string', format: 'date-time' }
        }
      },
      ReadingProgress: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          user_id: { type: 'integer' },
          story_id: { type: 'integer' },
          last_position: { type: 'integer' },
          is_completed: { type: 'boolean' },
          last_read_at: { type: 'string', format: 'date-time' }
        }
      },
      StoryTag: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          story_id: { type: 'integer' },
          tag: { type: 'string' },
          created_at: { type: 'string', format: 'date-time' }
        }
      },
      StoryMetrics: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          story_id: { type: 'integer' },
          reads: { type: 'integer' },
          likes: { type: 'integer' },
          forks: { type: 'integer' },
          comments: { type: 'integer' },
          avg_read_time: { type: 'number', format: 'float' },
          unique_readers: { type: 'integer' },
          last_metric_update: { type: 'string', format: 'date-time' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' }
        }
      }
    }
  },
  tags: [
    { name: 'Authentication', description: 'User authentication and registration' },
    { name: 'Stories', description: 'Story CRUD operations' },
    { name: 'Branches', description: 'Story branching and tree operations' },
    { name: 'Contributors', description: 'Story contributors and collaboration' },
    { name: 'Bookmarks', description: 'User bookmarks (v2.0)' },
    { name: 'Reading Progress', description: 'Reading progress tracking (v2.0)' },
    { name: 'Tags', description: 'Story tags and discovery (v2.0)' },
    { name: 'Metrics', description: 'Story analytics and metrics (v2.0)' },
    { name: 'Dashboard', description: 'Dashboard and statistics' },
    { name: 'Leaderboards', description: 'User rankings and leaderboards' },
    { name: 'Maintenance', description: 'Administrative and maintenance endpoints' }
  ]
};

export const swaggerOptions = {
  swaggerDefinition,
  apis: ['./server.js', './routes/*.js'] // Path to the API docs
};
