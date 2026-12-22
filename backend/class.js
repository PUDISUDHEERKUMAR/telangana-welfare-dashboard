
const mongoose = require("mongoose");

const classSchema = new mongoose.Schema(
    {
        class_id: {
            type: Number,
            required: true,
            unique: true
        },
        class: {
            type: String,
            required: true
        },
        student_count: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Class = mongoose.model("Class", classSchema);

module.exports = Class;
