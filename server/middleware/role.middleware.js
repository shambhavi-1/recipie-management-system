/**
 * Role-based access control middleware
 * Usage: requireRole('admin') or requireRole('user', 'admin')
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
    }

    if (!roles.includes(req.user.role)) {
      console.error(`[RoleDebug] 403 Rejected: User ${req.user.email} (role: ${req.user.role}) attempted to access path with restricted roles: ${roles.join(',')}`);
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not have permission to perform this action.' },
      });
    }

    console.log(`[RoleDebug] Access Granted: User ${req.user.email} role ${req.user.role} matches ${roles.join(',')}`);
    next();
  };
};

module.exports = { requireRole };
