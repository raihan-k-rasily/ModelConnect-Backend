const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
    getMyModelProfile, upsertModelProfile, uploadPortfolioImages,
    deletePortfolioImage, getModelProfileById, getMyAgentProfile, upsertAgentProfile
} = require('../controllers/profileController');
const { upload } = require('../config/cloudinary');

// Model routes
router.get('/model/me', protect, authorize('model'), getMyModelProfile);
router.post('/model', protect, authorize('model'), upsertModelProfile);
router.post('/model/portfolio', protect, authorize('model'), upload.array('images', 10), uploadPortfolioImages);
router.delete('/model/portfolio', protect, authorize('model'), deletePortfolioImage);
router.get('/model/:userId', protect, authorize('agent', 'admin'), getModelProfileById);

// Agent routes
router.get('/agent/me', protect, authorize('agent'), getMyAgentProfile);
router.post('/agent', protect, authorize('agent'), upsertAgentProfile);

module.exports = router;
