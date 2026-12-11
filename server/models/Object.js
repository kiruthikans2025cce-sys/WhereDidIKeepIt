
const mongoose = require("mongoose");

// GPS Schema
const gpsSchema = new mongoose.Schema(
    {
        latitude: {
            type: Number,
            min: -90,
            max: 90
        },
        longitude: {
            type: Number,
            min: -180,
            max: 180
        },
        accuracy: {
            type: Number,
            default: null
        },
        capturedAt: {
            type: Date,
            default: Date.now
        }
    },
    { _id: false }
);

// Object Schema
const objectSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true
        },

        // Manual location
        location: {
            type: String,
            required: true
        },

        // GPS coordinates
        gps: {
            type: gpsSchema,
            default: undefined
        },

        notes: {
            type: String,
            default: ""
        },

        icon: {
            type: String,
            default: "📦"
        },

        imageUrl: {
            type: String,
            default: ""
        },

        isFavorite: {
            type: Boolean,
            default: false
        },

        // Location history
        history: [
            {
                location: {
                    type: String
                },

                gps: {
                    type: gpsSchema,
                    default: undefined
                },

                changedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("StoredObject", objectSchema);
