const mongoose = require('mongoose');

const modelProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    age: {
        type: Number
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other']
    },
    height: {
        type: Number // in cm
    },
    weight: {
        type: Number // in kg
    },
    location: {
        type: String
    },
    skills: {
        type: [String]
    },
    experience: {
        type: String
    },
    portfolio: {
        type: [String] // Array of image URLs
    },
    isApproved: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('ModelProfile', modelProfileSchema);
