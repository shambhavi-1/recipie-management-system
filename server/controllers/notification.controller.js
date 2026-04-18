const Notification = require('../models/Notification.model');
const { getUnreadCount, resetUnreadCount } = require('../services/notification.service');
const { success, paginated } = require('../utils/apiResponse');
const { parsePagination } = require('../utils/paginate');

/** GET /notifications */
const getNotifications = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { recipient: req.user._id };
    if (req.query.unread === 'true') filter.isRead = false;

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .populate('actor', 'displayName avatar username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(filter),
    ]);

    return paginated(res, { data: notifications, page, limit, total });
  } catch (err) { next(err); }
};

/** GET /notifications/count */
const getUnreadCountHandler = async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user._id.toString());
    return success(res, { data: { count } });
  } catch (err) { next(err); }
};

/** PATCH /notifications/:id/read */
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, error: { message: 'Notification not found' } });
    return success(res, { data: { notification }, message: 'Marked as read' });
  } catch (err) { next(err); }
};

/** PATCH /notifications/read-all */
const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    await resetUnreadCount(req.user._id.toString());
    return success(res, { message: 'All notifications marked as read' });
  } catch (err) { next(err); }
};

/** DELETE /notifications/:id */
const deleteNotification = async (req, res, next) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
    return success(res, { message: 'Notification deleted' });
  } catch (err) { next(err); }
};

module.exports = { getNotifications, getUnreadCountHandler, markAsRead, markAllRead, deleteNotification };
