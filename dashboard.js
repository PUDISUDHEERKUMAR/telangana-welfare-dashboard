
const mongoose = require("mongoose");

const dashboardSchema = new mongoose.Schema(
    {
        dashboard_key: {
            type: String,
            required: true,
            unique: true
        }
    },
    {
        strict: false,
        timestamps: true
    }
);

const Dashboard = mongoose.model("Dashboard", dashboardSchema);

module.exports = Dashboard;
