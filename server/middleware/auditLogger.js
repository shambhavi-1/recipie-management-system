const AuditLog = require('../models/AuditLog.model');

/**
 * Middleware to automatically log admin actions.
 * Intercepts res.json to log successful non-GET mutations.
 */
const auditLogger = (req, res, next) => {
  // We only log non-GET requests that are successful
  const originalJson = res.json.bind(res);

  res.json = (body) => {
    // Only log if the request was successful and not a GET request
    // and if we have a user (should be authenticated by 'protect')
    if (res.statusCode >= 200 && res.statusCode < 300 && req.method !== 'GET' && req.user) {
      // Determine action string from URL
      // e.g. /api/v1/admin/recipes/123 -> 'recipes.update'
      const parts = req.originalUrl.split('/');
      const resource = parts[parts.indexOf('admin') + 1] || 'unknown';
      const actionMap = {
        POST: 'create',
        PATCH: 'update',
        PUT: 'update',
        DELETE: 'delete'
      };
      
      const action = `${resource}.${actionMap[req.method] || req.method.toLowerCase()}`;
      
      // Target identification
      const targetId = req.params.id;
      const targetModelMap = {
        recipes: 'Recipe',
        users: 'User',
        comments: 'Comment',
        categories: 'Category'
      };

      // Create log entry (non-blocking)
      AuditLog.create({
        admin: req.user._id,
        action,
        target: {
          model: targetModelMap[resource] || null,
          id: targetId || null
        },
        details: {
          query: req.query,
          body: req.body,
          result: body.success ? 'success' : 'failure'
        },
        ip: req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress
      }).catch(err => {
        console.error('Audit Log Error:', err);
      });
    }

    return originalJson(body);
  };

  next();
};

module.exports = auditLogger;
