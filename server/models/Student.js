const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [2, "Name must be at least 2 characters"],
        maxlength: [100, "Name cannot exceed 100 characters"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        trim: true,
        lowercase: true,
        unique: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please provide a valid email address"
        ]
    },
    course: {
        type: String,
        required: [true, "Course is required"],
        trim: true,
        minlength: [2, "Course must be at least 2 characters"],
        maxlength: [100, "Course cannot exceed 100 characters"]
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Student", studentSchema);