const Notification = require('../models/Notification');

// @desc    Get notifications for logged-in user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
    const notifs = await Notification.find({ user: req.user._id })
        .populate('from', 'name email role')
        .sort({ createdAt: -1 })
        .limit(50);
    res.json(notifs);
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllRead = async (req, res) => {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
};

module.exports = { getNotifications, markAllRead };
