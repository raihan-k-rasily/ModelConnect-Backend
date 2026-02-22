const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { addFavorite, removeFavorite, getMyFavorites, getAgentsWhoShortlisted } = require('../controllers/favoriteController');

router.get('/', protect, authorize('agent'), getMyFavorites);
router.get('/agents-interested', protect, authorize('model'), getAgentsWhoShortlisted);
router.post('/:modelId', protect, authorize('agent'), addFavorite);
router.delete('/:modelId', protect, authorize('agent'), removeFavorite);

module.exports = router;
