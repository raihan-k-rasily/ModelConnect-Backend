const Favorite = require('../models/Favorite');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Shortlist a model
// @route   POST /api/favorites/:modelId
// @access  Private (Agent)
const addFavorite = async (req, res) => {
    const modelId = req.params.modelId;
    const model = await User.findById(modelId);
    if (!model || model.role !== 'model') {
        return res.status(404).json({ message: 'Model not found' });
    }

    try {
        const fav = await Favorite.create({ agent: req.user._id, model: modelId });
        await Notification.create({
            user: modelId,
            type: 'shortlisted',
            from: req.user._id,
            message: `${req.user.name} shortlisted you`
        });
        res.status(201).json(fav);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: 'Already shortlisted' });
        }
        throw err;
    }
};

// @desc    Remove model from shortlist
// @route   DELETE /api/favorites/:modelId
// @access  Private (Agent)
const removeFavorite = async (req, res) => {
    await Favorite.findOneAndDelete({ agent: req.user._id, model: req.params.modelId });
    res.json({ message: 'Removed from shortlist' });
};

// @desc    Get agent's shortlisted models
// @route   GET /api/favorites
// @access  Private (Agent)
const getMyFavorites = async (req, res) => {
    const favorites = await Favorite.find({ agent: req.user._id })
        .populate({ path: 'model', select: 'name email' });
    res.json(favorites);
};

// @desc    Get agents who shortlisted this model
// @route   GET /api/favorites/agents-interested
// @access  Private (Model)
const getAgentsWhoShortlisted = async (req, res) => {
    const favorites = await Favorite.find({ model: req.user._id })
        .populate({ path: 'agent', select: 'name email' });
    res.json(favorites);
};

module.exports = { addFavorite, removeFavorite, getMyFavorites, getAgentsWhoShortlisted };
