const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getNotifications, getUnreadCountHandler, markAsRead, markAllRead, deleteNotification
} = require('../controllers/notification.controller');

router.use(protect);

router.get('/',            getNotifications);
router.get('/count',       getUnreadCountHandler);
router.patch('/read-all',  markAllRead);
router.patch('/:id/read',  markAsRead);
router.delete('/:id',      deleteNotification);

module.exports = router;
