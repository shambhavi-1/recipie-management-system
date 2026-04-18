const AnalyticsService = require('../services/analytics.service');
const { success } = require('../utils/apiResponse');

const getUserAnalytics = async (req, res, next) => {
  try {
    const data = await AnalyticsService.getUserAnalytics(req.user._id);
    return success(res, { data });
  } catch (err) { next(err); }
};

const getAdminAnalytics = async (req, res, next) => {
  try {
    const { period } = req.query;
    const data = await AnalyticsService.getAdminAnalytics(period);
    return success(res, { data });
  } catch (err) { next(err); }
};

module.exports = { getUserAnalytics, getAdminAnalytics };
