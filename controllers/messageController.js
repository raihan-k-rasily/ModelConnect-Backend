const Message = require('../models/Message');
const Notification = require('../models/Notification');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
    const { receiverId, content } = req.body;
    if (!receiverId || !content) {
        return res.status(400).json({ message: 'Receiver and content are required' });
    }
    const message = await Message.create({
        sender: req.user._id,
        receiver: receiverId,
        content
    });
    await Notification.create({
        user: receiverId,
        type: 'message_request',
        from: req.user._id,
        message: `New message from ${req.user.name}`
    });
    const populated = await message.populate('sender', 'name email role');
    res.status(201).json(populated);
};

// @desc    Get conversation between two users
// @route   GET /api/messages/:userId
// @access  Private
const getConversation = async (req, res) => {
    const partnerId = req.params.userId;
    const messages = await Message.find({
        $or: [
            { sender: req.user._id, receiver: partnerId },
            { sender: partnerId, receiver: req.user._id }
        ]
    }).populate('sender receiver', 'name email role').sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
        { sender: partnerId, receiver: req.user._id, isRead: false },
        { isRead: true }
    );
    res.json(messages);
};

// @desc    Get all conversations (inbox threads)
// @route   GET /api/messages/inbox
// @access  Private
const getInbox = async (req, res) => {
    const messages = await Message.find({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    }).populate('sender receiver', 'name email role').sort({ createdAt: -1 });

    // Unique threads
    const seen = new Set();
    const threads = messages.filter(msg => {
        const partnerId = msg.sender._id.toString() === req.user._id.toString()
            ? msg.receiver._id.toString()
            : msg.sender._id.toString();
        if (seen.has(partnerId)) return false;
        seen.add(partnerId);
        return true;
    });
    res.json(threads);
};

module.exports = { sendMessage, getConversation, getInbox };
