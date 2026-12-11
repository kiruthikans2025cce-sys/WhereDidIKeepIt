
const User = require("../models/User");
const {
    getPublicVapidKey
} = require("../utils/pushNotification");

// Send public VAPID key to frontend
const getVapidPublicKey = (req, res) => {
    try {
        const publicKey = getPublicVapidKey();

        res.status(200).json({
            publicKey
        });
    } catch (error) {
        res.status(500).json({
            message: "Unable to get VAPID public key"
        });
    }
};

// Save browser subscription in MongoDB
const saveSubscription = async (req, res) => {
    try {
        const subscription = req.body;

        if (
            !subscription ||
            !subscription.endpoint ||
            !subscription.keys
        ) {
            return res.status(400).json({
                message: "Invalid push subscription"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                pushSubscription: subscription
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Notification subscription saved successfully"
        });

    } catch (error) {
        console.error("Subscription Error:", error);

        res.status(500).json({
            message: "Failed to save notification subscription"
        });
    }
};

module.exports = {
    getVapidPublicKey,
    saveSubscription
};
