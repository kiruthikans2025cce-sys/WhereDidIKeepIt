
const StoredObject = require("../models/Object");

// GPS VALIDATION
const getGPSData = (latitude, longitude, accuracy) => {
    if (latitude === undefined || longitude === undefined) {
        return null;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        throw new Error("Invalid GPS coordinates");
    }

    const gps = {
        latitude: lat,
        longitude: lng,
        capturedAt: new Date()
    };

    if (accuracy !== undefined && accuracy !== null) {
        const accuracyValue = Number(accuracy);

        if (!Number.isFinite(accuracyValue) || accuracyValue < 0) {
            throw new Error("Invalid GPS accuracy");
        }

        gps.accuracy = accuracyValue;
    }

    return gps;
};

// ADD OBJECT
const addObject = async (req, res) => {
    try {
        const {
            name,
            category,
            location,
            notes,
            icon,
            imageUrl,
            latitude,
            longitude,
            accuracy
        } = req.body;

        if (!name || !category || !location) {
            return res.status(400).json({
                message: "Name, category and location are required"
            });
        }

        const gps = getGPSData(latitude, longitude, accuracy);

        const newObject = await StoredObject.create({
            user: req.user.id,
            name,
            category,
            location,
            notes,
            icon,
            imageUrl,
            gps: gps || undefined,
            history: [
                {
                    location,
                    gps: gps || undefined,
                    changedAt: new Date()
                }
            ]
        });

        res.status(201).json({
            message: "Object added successfully",
            object: newObject
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// GET ALL OBJECTS + SEARCH + FILTER
const getObjects = async (req, res) => {
    try {
        const { search, category, location, favorite } = req.query;

        const filter = {
            user: req.user.id
        };

        if (search) {
            filter.$or = [
                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    category: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    location: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        if (category) {
            filter.category = category;
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (favorite === "true") {
            filter.isFavorite = true;
        }

        const objects = await StoredObject.find(filter)
            .sort({ updatedAt: -1 });

        res.status(200).json(objects);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET SINGLE OBJECT
const getObjectById = async (req, res) => {
    try {
        const object = await StoredObject.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!object) {
            return res.status(404).json({
                message: "Object not found"
            });
        }

        res.status(200).json(object);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE OBJECT
const updateObject = async (req, res) => {
    try {
        const object = await StoredObject.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!object) {
            return res.status(404).json({
                message: "Object not found"
            });
        }

        const allowedFields = [
            "name",
            "category",
            "location",
            "notes",
            "icon",
            "imageUrl"
        ];

        const locationChanged =
            req.body.location !== undefined &&
            req.body.location !== object.location;

        const hasLatitude = req.body.latitude !== undefined;
        const hasLongitude = req.body.longitude !== undefined;

        if (hasLatitude !== hasLongitude) {
            return res.status(400).json({
                message: "Both latitude and longitude are required"
            });
        }

        let newGPS = null;

        if (hasLatitude && hasLongitude) {
            newGPS = getGPSData(
                req.body.latitude,
                req.body.longitude,
                req.body.accuracy
            );
        } else if (!locationChanged && object.gps) {
            newGPS = {
                latitude: object.gps.latitude,
                longitude: object.gps.longitude,
                accuracy: object.gps.accuracy,
                capturedAt: object.gps.capturedAt
            };
        }

        const gpsChanged =
            hasLatitude &&
            hasLongitude &&
            (
                !object.gps ||
                object.gps.latitude !== newGPS.latitude ||
                object.gps.longitude !== newGPS.longitude
            );

        // Update object fields
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                object[field] = req.body[field];
            }
        });

        // Update GPS and location history
        if (locationChanged || gpsChanged) {
            object.gps = newGPS || undefined;

            object.history.push({
                location: object.location,
                gps: newGPS || undefined,
                changedAt: new Date()
            });
        }

        await object.save();

        res.status(200).json({
            message: "Object updated successfully",
            object
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// UPDATE OBJECT LOCATION + GPS
const updateObjectLocation = async (req, res) => {
    try {
        const {
            location,
            latitude,
            longitude,
            accuracy
        } = req.body;

        if (!location || !location.trim()) {
            return res.status(400).json({
                message: "Location is required"
            });
        }

        const object = await StoredObject.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!object) {
            return res.status(404).json({
                message: "Object not found"
            });
        }

        const hasLatitude = latitude !== undefined;
        const hasLongitude = longitude !== undefined;

        if (hasLatitude !== hasLongitude) {
            return res.status(400).json({
                message: "Both latitude and longitude are required"
            });
        }

        const gps = getGPSData(latitude, longitude, accuracy);

        object.location = location.trim();
        object.gps = gps || undefined;

        object.history.push({
            location: object.location,
            gps: gps || undefined,
            changedAt: new Date()
        });

        await object.save();

        res.status(200).json({
            message: "Object location updated successfully",
            object
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// DELETE OBJECT
const deleteObject = async (req, res) => {
    try {
        const object = await StoredObject.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!object) {
            return res.status(404).json({
                message: "Object not found"
            });
        }

        res.status(200).json({
            message: "Object deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// TOGGLE FAVORITE
const toggleFavorite = async (req, res) => {
    try {
        const object = await StoredObject.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!object) {
            return res.status(404).json({
                message: "Object not found"
            });
        }

        object.isFavorite = !object.isFavorite;

        await object.save();

        res.status(200).json({
            message: "Favorite status updated",
            object
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addObject,
    getObjects,
    getObjectById,
    updateObject,
    updateObjectLocation,
    deleteObject,
    toggleFavorite
};
