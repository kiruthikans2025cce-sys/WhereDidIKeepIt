
const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        object: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StoredObject",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            default: ""
        },

        remindAt: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "sent", "completed"],
            default: "pending"
        },

        sentAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

reminderSchema.index({
    status: 1,
    remindAt: 1
});

reminderSchema.index({
    user: 1,
    remindAt: 1
});

module.exports = mongoose.model("Reminder", reminderSchema);
