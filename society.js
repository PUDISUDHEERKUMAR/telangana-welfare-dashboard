const mongoose = require("mongoose");

const societySchema = new mongoose.Schema({
    society_id: {
        type: String,
        required: true,
        unique: true
    },

    hostel_total: Number,
    hostel_profile_completed: Number,
    hostel_profile_pending: Number,

    boarder_total: Number,
    boarder_profile_completed: Number,
    boarder_profile_pending: Number,

    employee_total: Number,
    employee_profile_completed: Number,
    employee_profile_pending: Number,

    total_logins: Number,
    cumulative_logins: Number,
    today_logins: Number
});

module.exports = mongoose.model("Society", societySchema);