const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getDashboardStats, getAllUsers, getPendingProfiles, reviewProfile, deleteUser } = require('../controllers/adminController');

router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.get('/pending', protect, authorize('admin'), getPendingProfiles);
router.put('/profile/:profileId/approval', protect, authorize('admin'), reviewProfile);
router.delete('/users/:userId', protect, authorize('admin'), deleteUser);

module.exports = router;
