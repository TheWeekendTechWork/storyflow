import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // Token expires in 7 days
const SALT_ROUNDS = 10;

class AuthService {
  constructor(db) {
    this.db = db;
  }

  /**
   * Register a new user
   * @param {Object} userData - { username, email, password, displayName }
   * @returns {Promise<Object>} - { user, token }
   */
  async register(userData) {
    const { username, email, password, displayName } = userData;

    // Validate input
    if (!username || !email || !password) {
      throw new Error('Username, email, and password are required');
    }

    // Check if user already exists
    const existingUser = this.db.prepare(
      'SELECT id FROM users WHERE username = ? OR email = ?'
    ).get(username, email);

    if (existingUser) {
      throw new Error('Username or email already exists');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    // Generate avatar URL
    const avatar_url = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

    // Insert user
    const stmt = this.db.prepare(`
      INSERT INTO users (username, email, password_hash, display_name, avatar_url, last_login)
      VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    const result = stmt.run(username, email, password_hash, displayName || username, avatar_url);

    // Get the created user
    const user = this.db.prepare('SELECT id, username, email, display_name, avatar_url, created_at FROM users WHERE id = ?')
      .get(result.lastInsertRowid);

    // Generate JWT token
    const token = this.generateToken(user);

    return { user, token };
  }

  /**
   * Login user
   * @param {string} usernameOrEmail - Username or email
   * @param {string} password - Password
   * @returns {Promise<Object>} - { user, token }
   */
  async login(usernameOrEmail, password) {
    // Find user by username or email
    const user = this.db.prepare(`
      SELECT * FROM users 
      WHERE (username = ? OR email = ?) AND is_active = 1
    `).get(usernameOrEmail, usernameOrEmail);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    this.db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?')
      .run(user.id);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    // Generate JWT token
    const token = this.generateToken(userWithoutPassword);

    return { user: userWithoutPassword, token };
  }

  /**
   * Verify JWT token and return user
   * @param {string} token - JWT token
   * @returns {Object} - User object
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Generate JWT token
   * @param {Object} user - User object
   * @returns {string} - JWT token
   */
  generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        display_name: user.display_name,
        avatar_url: user.avatar_url
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
  }

  /**
   * Get user by ID
   * @param {number} userId - User ID
   * @returns {Object} - User object without password
   */
  getUserById(userId) {
    const user = this.db.prepare(`
      SELECT id, username, email, display_name, avatar_url, created_at, last_login
      FROM users WHERE id = ?
    `).get(userId);

    return user;
  }

  /**
   * Get user by username
   * @param {string} username - Username
   * @returns {Object} - User object without password
   */
  getUserByUsername(username) {
    const user = this.db.prepare(`
      SELECT id, username, email, display_name, avatar_url, created_at, last_login
      FROM users WHERE username = ?
    `).get(username);

    return user;
  }

  /**
   * Update user profile
   * @param {number} userId - User ID
   * @param {Object} updates - { displayName, avatarUrl }
   * @returns {Object} - Updated user
   */
  updateProfile(userId, updates) {
    const { displayName, avatarUrl } = updates;
    
    const fields = [];
    const values = [];
    
    if (displayName !== undefined) {
      fields.push('display_name = ?');
      values.push(displayName);
    }
    
    if (avatarUrl !== undefined) {
      fields.push('avatar_url = ?');
      values.push(avatarUrl);
    }
    
    if (fields.length === 0) {
      return this.getUserById(userId);
    }
    
    values.push(userId);
    
    this.db.prepare(`
      UPDATE users SET ${fields.join(', ')} WHERE id = ?
    `).run(...values);

    return this.getUserById(userId);
  }
}

export default AuthService;
