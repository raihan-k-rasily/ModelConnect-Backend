const mongoose = require('mongoose');

const agentProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    agencyName: {
        type: String,
        required: true
    },
    location: {
        type: String
    },
    description: {
        type: String
    },
    contactNumber: {
        type: String
    },
    website: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('AgentProfile', agentProfileSchema);
