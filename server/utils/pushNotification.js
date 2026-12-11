
require("dotenv").config();

const webpush = require("web-push");

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

// Send notification to subscribed browser
const sendPushNotification = async (subscription, payload) => {
    try {
        await webpush.sendNotification(
            subscription,
            JSON.stringify(payload)
        );

        return true;
    } catch (error) {
        console.error("Push Notification Error:", error);

        if (error.statusCode === 410 || error.statusCode === 404) {
            console.log("Subscription expired or invalid.");
        }

        throw error;
    }
};

// Get public VAPID key for frontend
const getPublicVapidKey = () => {
    return process.env.VAPID_PUBLIC_KEY;
};

module.exports = {
    sendPushNotification,
    getPublicVapidKey
};
