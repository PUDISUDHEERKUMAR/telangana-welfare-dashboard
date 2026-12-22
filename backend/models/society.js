
const mongoose = require("mongoose");

const societySchema = new mongoose.Schema({

    society_id: {
        type: String,
        required: true,
        unique: true
    },

    hostel_total: {
        type: Number,
        default: 0
    },

    hostel_profile_completed: {
        type: Number,
        default: 0
    },

    hostel_profile_pending: {
        type: Number,
        default: 0
    },

    boarder_total: {
        type: Number,
        default: 0
    }

});

const Society = mongoose.model("Society", societySchema);

module.exports = Society;
