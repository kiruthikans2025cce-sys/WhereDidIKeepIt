
const Reminder = require("../models/Reminder");
const StoredObject = require("../models/Object");

// CREATE REMINDER
const createReminder = async (req, res) => {
    try {
        const { objectId, title, message, remindAt } = req.body;

        if (!objectId || !title || !remindAt) {
            return res.status(400).json({
                message: "Object, title and reminder time are required"
            });
        }

        // Check whether object belongs to logged-in user
        const object = await StoredObject.findOne({
            _id: objectId,
            user: req.user.id
        });

        if (!object) {
            return res.status(404).json({
                message: "Object not found"
            });
        }

        const reminderDate = new Date(remindAt);

        if (isNaN(reminderDate.getTime())) {
            return res.status(400).json({
                message: "Invalid reminder date"
            });
        }

        if (reminderDate <= new Date()) {
            return res.status(400).json({
                message: "Reminder time must be in the future"
            });
        }

        const reminder = await Reminder.create({
            user: req.user.id,
            object: objectId,
            title: title.trim(),
            message: message || "",
            remindAt: reminderDate
        });

        res.status(201).json({
            message: "Reminder created successfully",
            reminder
        });

    } catch (error) {
        console.error("Create Reminder Error:", error);

        res.status(500).json({
            message: "Failed to create reminder"
        });
    }
};

// GET ALL REMINDERS
const getReminders = async (req, res) => {
    try {
        const reminders = await Reminder.find({
            user: req.user.id
        })
        .populate("object", "name category location icon")
        .sort({ remindAt: 1 });

        res.status(200).json(reminders);

    } catch (error) {
        console.error("Get Reminders Error:", error);

        res.status(500).json({
            message: "Failed to fetch reminders"
        });
    }
};

// DELETE REMINDER
const deleteReminder = async (req, res) => {
    try {
        const reminder = await Reminder.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!reminder) {
            return res.status(404).json({
                message: "Reminder not found"
            });
        }

        res.status(200).json({
            message: "Reminder deleted successfully"
        });

    } catch (error) {
        console.error("Delete Reminder Error:", error);

        res.status(500).json({
            message: "Failed to delete reminder"
        });
    }
};

// COMPLETE REMINDER
const completeReminder = async (req, res) => {
    try {
        const reminder = await Reminder.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                status: "completed"
            },
            { new: true }
        );

        if (!reminder) {
            return res.status(404).json({
                message: "Reminder not found"
            });
        }

        res.status(200).json({
            message: "Reminder completed successfully",
            reminder
        });

    } catch (error) {
        console.error("Complete Reminder Error:", error);

        res.status(500).json({
            message: "Failed to complete reminder"
        });
    }
};

module.exports = {
    createReminder,
    getReminders,
    deleteReminder,
    completeReminder
};
