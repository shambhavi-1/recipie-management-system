/**
 * Subscription tier guard middleware
 *
 * Usage: requireTier('pro')  or  requireTier('pro', 'chef')
 *
 * The tier order is:  free < pro < chef
 * A user passes if their tier meets the minimum of the allowed tiers.
 */

const TIER_ORDER = { free: 0, pro: 1, chef: 2 };

const requireTier = (...tiers) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
    }

    const minRequired = Math.min(...tiers.map((t) => TIER_ORDER[t] ?? 0));
    const userTier    = req.user.tier ?? 'free';
    const userLevel   = TIER_ORDER[userTier] ?? 0;

    if (userLevel >= minRequired) return next();

    return res.status(403).json({
      success: false,
      error: {
        code: 'UPGRADE_REQUIRED',
        message: `This feature requires a ${tiers.join(' or ')} subscription.`,
        upgradeUrl: '/subscribe',
      },
    });
  };
};

module.exports = { requireTier };
