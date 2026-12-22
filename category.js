
const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        category_id: {
            type: Number,
            required: true,
            unique: true
        },
        category_name: {
            type: String,
            required: true
        },
        hostel_count: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
