const ModelProfile = require('../models/ModelProfile');

// @desc    Search models with filters
// @route   GET /api/search/models
// @access  Private (Agent)
const searchModels = async (req, res) => {
    const { location, minHeight, maxHeight, category, experience, page = 1, limit = 12 } = req.query;

    const query = { isApproved: true };

    if (location) query.location = { $regex: location, $options: 'i' };
    if (category) query.category = { $in: [category] };
    if (experience) query.experience = experience;
    if (minHeight || maxHeight) {
        query.height = {};
        if (minHeight) query.height.$gte = Number(minHeight);
        if (maxHeight) query.height.$lte = Number(maxHeight);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await ModelProfile.countDocuments(query);
    const profiles = await ModelProfile.find(query)
        .populate('user', 'name email')
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 });

    res.json({
        profiles,
        totalPages: Math.ceil(total / Number(limit)),
        currentPage: Number(page),
        total
    });
};

module.exports = { searchModels };
