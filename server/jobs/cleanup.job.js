const cron = require('node-cron');
const mongoose = require('mongoose');

/**
 * Daily maintenance job — runs at 02:00 UTC.
 *
 * Tasks:
 * 1. Purge RecipeVersions beyond latest 20 per recipe
 * 2. Expire canceled Subscriptions past currentPeriodEnd → reset User.tier to 'free'
 */
const startCleanupJob = () => {
  cron.schedule('0 2 * * *', async () => {
    console.log('[Cleanup] Starting daily maintenance...');

    // ── 1. Prune old recipe versions ──
    try {
      const RecipeVersion = mongoose.model('RecipeVersion');
      const Recipe = mongoose.model('Recipe');

      const recipes = await Recipe.find({}).select('_id').lean();
      for (const recipe of recipes) {
        const versions = await RecipeVersion.find({ recipe: recipe._id })
          .sort({ version: -1 })
          .skip(20)
          .select('_id')
          .lean();

        if (versions.length > 0) {
          const ids = versions.map((v) => v._id);
          await RecipeVersion.deleteMany({ _id: { $in: ids } });
        }
      }
      console.log('[Cleanup] Recipe version pruning complete');
    } catch (err) {
      console.error('[Cleanup] Version prune error:', err.message);
    }

    // ── 2. Expire canceled subscriptions past period end ──
    try {
      const Subscription = mongoose.model('Subscription');
      const User = mongoose.model('User');

      const expired = await Subscription.find({
        status: 'canceled',
        currentPeriodEnd: { $lt: new Date() },
      });

      for (const sub of expired) {
        await User.findByIdAndUpdate(sub.user, { tier: 'free' });
      }
      console.log(`[Cleanup] Expired ${expired.length} canceled subscriptions`);
    } catch (err) {
      console.error('[Cleanup] Subscription expiry error:', err.message);
    }

    console.log('[Cleanup] Done');
  }, {
    timezone: 'UTC',
  });

  console.log('✅ Cleanup cron job scheduled (daily 02:00 UTC)');
};

module.exports = { startCleanupJob };
