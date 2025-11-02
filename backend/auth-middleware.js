import AuthService from './auth-service.js';

/**
 * Middleware to require authentication
 * Verifies JWT token and attaches user to request
 */
function requireAuth(authService) {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix
      
      // Verify token
      const user = authService.verifyToken(token);
      
      // Attach user to request
      req.user = user;
      
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

/**
 * Optional auth middleware - doesn't fail if no token
 * Useful for endpoints that work for both authenticated and non-authenticated users
 */
function optionalAuth(authService) {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const user = authService.verifyToken(token);
        req.user = user;
      }
      
      next();
    } catch (error) {
      // Continue without user
      next();
    }
  };
}

export { requireAuth, optionalAuth };
