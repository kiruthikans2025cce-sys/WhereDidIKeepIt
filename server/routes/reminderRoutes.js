
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createReminder,
    getReminders,
    deleteReminder,
    completeReminder
} = require("../controllers/reminderController");

// All reminder routes require login
router.use(authMiddleware);

// Create reminder
router.post("/", createReminder);

// Get all reminders
router.get("/", getReminders);

// Delete reminder
router.delete("/:id", deleteReminder);

// Mark reminder as completed
router.patch("/:id/complete", completeReminder);

module.exports = router;
