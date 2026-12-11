
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getVapidPublicKey,
    saveSubscription
} = require("../controllers/notificationController");

router.get("/public-key", getVapidPublicKey);

router.post("/subscribe", authMiddleware, saveSubscription);

module.exports = router;
