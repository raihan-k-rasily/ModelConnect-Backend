const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { searchModels } = require('../controllers/searchController');

router.get('/models', protect, authorize('agent', 'admin'), searchModels);

module.exports = router;
