
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addObject,
    getObjects,
    getObjectById,
    updateObject,
    updateObjectLocation,
    deleteObject,
    toggleFavorite
} = require("../controllers/objectController");

router.use(authMiddleware);

// Add object
router.post("/", addObject);

// Get all objects
router.get("/", getObjects);

// Get single object
router.get("/:id", getObjectById);

// Edit object
router.put("/:id", updateObject);

// Update location and GPS
router.patch("/:id/location", updateObjectLocation);

// Delete object
router.delete("/:id", deleteObject);

// Favorite object
router.patch("/:id/favorite", toggleFavorite);

module.exports = router;
