
const cron = require("node-cron");
const Reminder = require("../models/Reminder");
const User = require("../models/User");
const { sendPushNotification } = require("./pushNotification");

const startReminderScheduler = () => {
    console.log("Reminder Scheduler Started!");

    cron.schedule("*/10 * * * * *", async () => {
        try {
            const now = new Date();

            const reminders = await Reminder.find({
                status: "pending",
                remindAt: { $lte: now }
            }).populate("object", "name location");

            for (const reminder of reminders) {
                try {
                    const user = await User.findById(reminder.user);

                    if (!user || !user.pushSubscription) {
                        console.log("No push subscription:", reminder._id);
                        continue;
                    }

                    await sendPushNotification(user.pushSubscription, {
                        title: reminder.title,
                        body: reminder.message ||
                            `Reminder for ${reminder.object?.name || "your object"}`,
                        url: "/dashboard"
                    });

                    await Reminder.findOneAndUpdate(
                        { _id: reminder._id, status: "pending" },
                        {
                            status: "sent",
                            sentAt: new Date()
                        }
                    );

                    console.log("Reminder sent and status updated:", reminder.title);

                } catch (error) {
                    console.error("Reminder delivery failed:", error.message);
                }
            }

        } catch (error) {
            console.error("Reminder Scheduler Error:", error);
        }
    });
};

module.exports = startReminderScheduler;
