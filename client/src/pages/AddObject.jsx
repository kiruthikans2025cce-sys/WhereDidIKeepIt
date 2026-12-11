
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./AddObject.css";

function AddObject() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        location: "",
        notes: ""
    });

    const [gps, setGps] = useState(null);
    const [gpsLoading, setGpsLoading] = useState(false);
    const [gpsError, setGpsError] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // HANDLE INPUT CHANGE
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // GET CURRENT GPS LOCATION
    const getCurrentLocation = () => {
        setGpsError("");
        setGps(null);

        if (!navigator.geolocation) {
            setGpsError(
                "Geolocation is not supported by your browser."
            );
            return;
        }

        setGpsLoading(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const locationData = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy
                };

                setGps(locationData);
                setGpsLoading(false);

                setGpsError("");
            },

            (err) => {
                let message = "Unable to get your location.";

                if (err.code === 1) {
                    message =
                        "Location permission denied. Please allow location access.";
                } else if (err.code === 2) {
                    message =
                        "Your current location is unavailable.";
                } else if (err.code === 3) {
                    message =
                        "Location request timed out. Try again.";
                }

                setGpsError(message);
                setGpsLoading(false);
            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    };

    // ADD OBJECT TO MONGODB
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!formData.name.trim() ||
            !formData.category ||
            !formData.location.trim()) {
            setError("Please fill all required fields.");
            return;
        }

        try {
            setLoading(true);

            const objectData = {
                name: formData.name.trim(),
                category: formData.category,
                location: formData.location.trim(),
                notes: formData.notes.trim()
            };

            // Attach GPS only when user captured it
            if (gps) {
                objectData.latitude = gps.latitude;
                objectData.longitude = gps.longitude;
                objectData.accuracy = gps.accuracy;
            }

            const response = await API.post(
                "/objects",
                objectData
            );

            alert(
                response.data.message ||
                "Object added successfully!"
            );

            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add object. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-object-page">

            <div className="add-object-card">

                {/* HEADER */}
                <div className="add-object-header">

                    <h1>
                        <span className="add-object-icon">＋</span>
                        Add New Object
                    </h1>

                    <p>
                        Save your item's details so you can find it easily.
                    </p>

                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit}>

                    <label>Object Name</label>

                    <input
                        type="text"
                        name="name"
                        placeholder="Example: House Keys"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <label>Category</label>

                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Category</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Documents">Documents</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Others">Others</option>
                    </select>

                    <label>Where did you keep it?</label>

                    <input
                        type="text"
                        name="location"
                        placeholder="Example: Bedroom - Cupboard - Top Shelf"
                        value={formData.location}
                        onChange={handleChange}
                        required
                    />

                    {/* GPS LOCATION SECTION */}
                    <div className="gps-section">

                        <label>📍 GPS Location (Optional)</label>

                        <p className="gps-description">
                            Capture your current location using GPS.
                        </p>

                        <button
                            type="button"
                            className="gps-button"
                            onClick={getCurrentLocation}
                            disabled={gpsLoading || loading}
                        >
                            {gpsLoading
                                ? "Getting Location..."
                                : "📍 Get Current Location"}
                        </button>

                        {/* GPS SUCCESS */}
                        {gps && (
                            <div className="gps-success">

                                <p>✅ GPS Location Captured!</p>

                                <p>
                                    Latitude: {gps.latitude.toFixed(6)}
                                </p>

                                <p>
                                    Longitude: {gps.longitude.toFixed(6)}
                                </p>

                                <p>
                                    Accuracy: ±{Math.round(gps.accuracy)} metres
                                </p>

                                <button
                                    type="button"
                                    className="gps-remove-button"
                                    onClick={() => setGps(null)}
                                >
                                    Remove GPS
                                </button>

                            </div>
                        )}

                        {/* GPS ERROR */}
                        {gpsError && (
                            <p className="gps-error">
                                {gpsError}
                            </p>
                        )}

                    </div>

                    <label>Additional Notes</label>

                    <textarea
                        name="notes"
                        placeholder="Enter any additional details..."
                        value={formData.notes}
                        onChange={handleChange}
                        rows="4"
                    />

                    {/* ERROR MESSAGE */}
                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}

                    {/* SAVE BUTTON */}
                    <button
                        type="submit"
                        className="save-object-btn"
                        disabled={loading || gpsLoading}
                    >
                        {loading ? "Saving..." : "Save Object"}
                    </button>

                    {/* CANCEL BUTTON */}
                    <button
                        type="button"
                        className="cancel-object-btn"
                        onClick={() => navigate("/dashboard")}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                </form>

            </div>

        </div>
    );
}

export default AddObject;
