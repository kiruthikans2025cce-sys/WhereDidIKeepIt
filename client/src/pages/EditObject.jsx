
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api";
import "./AddObject.css";

function EditObject() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        location: "",
        notes: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // GET EXISTING OBJECT
    useEffect(() => {
        const fetchObject = async () => {
            try {
                const response = await API.get(`/objects/${id}`);

                const object = response.data;

                setFormData({
                    name: object.name || "",
                    category: object.category || "",
                    location: object.location || "",
                    notes: object.notes || ""
                });

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load object details"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchObject();
    }, [id]);

    // INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // UPDATE OBJECT
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            setSaving(true);

            await API.put(`/objects/${id}`, formData);

            alert("Object updated successfully!");

            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update object"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="add-object-page">
                <p>Loading object details...</p>
            </div>
        );
    }

    if (error && !formData.name) {
        return (
            <div className="add-object-page">
                <div className="add-object-card">
                    <h2>Unable to open object</h2>
                    <p className="error-message">{error}</p>

                    <button
                        className="cancel-object-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="add-object-page">

            <div className="add-object-card">

                <h1>✏️ Update Object</h1>

                <p>
                    Change your item's details and save the updates.
                </p>

                <form onSubmit={handleSubmit}>

                    <label>Object Name</label>

                    <input
                        type="text"
                        name="name"
                        placeholder="Enter object name"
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
                        placeholder="Enter location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                    />

                    <label>Additional Notes</label>

                    <textarea
                        name="notes"
                        placeholder="Enter additional details"
                        value={formData.notes}
                        onChange={handleChange}
                        rows="4"
                    />

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="save-object-btn"
                        disabled={saving}
                    >
                        {saving ? "Updating..." : "Update Object"}
                    </button>

                    <button
                        type="button"
                        className="cancel-object-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        Cancel
                    </button>

                </form>

            </div>

        </div>
    );
}

export default EditObject;
