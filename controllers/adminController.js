const User = require('../models/User');
const ModelProfile = require('../models/ModelProfile');
const AgentProfile = require('../models/AgentProfile');

// @desc    Admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
    const totalModels = await User.countDocuments({ role: 'model' });
    const totalAgents = await User.countDocuments({ role: 'agent' });
    const pendingApprovals = await ModelProfile.countDocuments({ isApproved: false });
    const approvedModels = await ModelProfile.countDocuments({ isApproved: true });
    res.json({ totalModels, totalAgents, pendingApprovals, approvedModels });
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });
    res.json({ users, total, currentPage: Number(page), totalPages: Math.ceil(total / Number(limit)) });
};

// @desc    Get pending model approvals
// @route   GET /api/admin/pending
// @access  Private (Admin)
const getPendingProfiles = async (req, res) => {
    const profiles = await ModelProfile.find({ isApproved: false }).populate('user', 'name email createdAt');
    res.json(profiles);
};

// @desc    Approve or reject a model profile
// @route   PUT /api/admin/profile/:profileId/approval
// @access  Private (Admin)
const reviewProfile = async (req, res) => {
    const { approved } = req.body;
    const profile = await ModelProfile.findByIdAndUpdate(
        req.params.profileId,
        { isApproved: approved },
        { new: true }
    ).populate('user', 'name email');

    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const { Notification } = require('../models/Notification');
    await Notification.create({
        user: profile.user._id,
        type: approved ? 'profile_approved' : 'profile_rejected',
        message: approved ? 'Your profile has been approved!' : 'Your profile was not approved. Please update and resubmit.'
    }).catch(() => { }); // Non-blocking

    res.json(profile);
};

// @desc    Block or delete a user
// @route   DELETE /api/admin/users/:userId
// @access  Private (Admin)
const deleteUser = async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User removed' });
};

module.exports = { getDashboardStats, getAllUsers, getPendingProfiles, reviewProfile, deleteUser };
