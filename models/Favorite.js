const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
    agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    model: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

// Ensure one agent can shortlist a model only once
favoriteSchema.index({ agent: 1, model: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
