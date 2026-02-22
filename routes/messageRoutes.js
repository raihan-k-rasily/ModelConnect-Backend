const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { sendMessage, getConversation, getInbox } = require('../controllers/messageController');

router.get('/inbox', protect, getInbox);
router.post('/', protect, sendMessage);
router.get('/:userId', protect, getConversation);

module.exports = router;
