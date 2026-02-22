const ModelProfile = require('../models/ModelProfile');
const AgentProfile = require('../models/AgentProfile');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { uploadToCloudinary } = require('../config/cloudinary');

// @desc    Get current model's profile
// @route   GET /api/profile/model/me
// @access  Private (Model)
const getMyModelProfile = async (req, res) => {
    const profile = await ModelProfile.findOne({ user: req.user._id }).populate('user', 'name email');
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
};

// @desc    Create or update model profile
// @route   POST /api/profile/model
// @access  Private (Model)
const upsertModelProfile = async (req, res) => {
    const { age, gender, height, weight, location, skills, experience, bio, category } = req.body;
    const profileData = { age, gender, height, weight, location, skills, experience, bio, category };

    let profile = await ModelProfile.findOne({ user: req.user._id });
    if (profile) {
        profile = await ModelProfile.findOneAndUpdate({ user: req.user._id }, profileData, { new: true });
    } else {
        profileData.user = req.user._id;
        profile = await ModelProfile.create(profileData);
    }
    res.json(profile);
};

// @desc    Upload portfolio images to profile
// @route   POST /api/profile/model/portfolio
// @access  Private (Model)
const uploadPortfolioImages = async (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
    }
    const uploadPromises = req.files.map(f => uploadToCloudinary(f.buffer));
    const results = await Promise.all(uploadPromises);
    const imageUrls = results.map(r => r.secure_url);
    const profile = await ModelProfile.findOneAndUpdate(
        { user: req.user._id },
        { $push: { portfolio: { $each: imageUrls } } },
        { new: true, upsert: true }
    );
    res.json({ portfolio: profile.portfolio });
};

// @desc    Delete a portfolio image
// @route   DELETE /api/profile/model/portfolio
// @access  Private (Model)
const deletePortfolioImage = async (req, res) => {
    const { imageUrl } = req.body;
    await ModelProfile.findOneAndUpdate(
        { user: req.user._id },
        { $pull: { portfolio: imageUrl } }
    );
    res.json({ message: 'Image removed' });
};

// @desc    Get a model's public profile (agent viewing)
// @route   GET /api/profile/model/:userId
// @access  Private (Agent/Admin)
const getModelProfileById = async (req, res) => {
    const profile = await ModelProfile.findOne({ user: req.params.userId }).populate('user', 'name email');
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    // Log view notification if agent is viewing
    if (req.user.role === 'agent') {
        await Notification.create({
            user: req.params.userId,
            type: 'profile_view',
            from: req.user._id,
            message: `${req.user.name} viewed your profile`
        });
    }
    res.json(profile);
};

// @desc    Get own agent profile
// @route   GET /api/profile/agent/me
// @access  Private (Agent)
const getMyAgentProfile = async (req, res) => {
    const profile = await AgentProfile.findOne({ user: req.user._id }).populate('user', 'name email');
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
};

// @desc    Create or update agent profile
// @route   POST /api/profile/agent
// @access  Private (Agent)
const upsertAgentProfile = async (req, res) => {
    const { agencyName, location, description, contactNumber, website } = req.body;
    const profileData = { agencyName, location, description, contactNumber, website };

    let profile = await AgentProfile.findOne({ user: req.user._id });
    if (profile) {
        profile = await AgentProfile.findOneAndUpdate({ user: req.user._id }, profileData, { new: true });
    } else {
        profileData.user = req.user._id;
        profile = await AgentProfile.create(profileData);
    }
    res.json(profile);
};

module.exports = {
    getMyModelProfile,
    upsertModelProfile,
    uploadPortfolioImages,
    deletePortfolioImage,
    getModelProfileById,
    getMyAgentProfile,
    upsertAgentProfile
};
