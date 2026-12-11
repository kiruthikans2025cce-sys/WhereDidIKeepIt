
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./Reminders.css";

function Reminders() {
    const navigate = useNavigate();

    const [objects, setObjects] = useState([]);
    const [reminders, setReminders] = useState([]);

    const [objectId, setObjectId] = useState("");
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [remindAt, setRemindAt] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = async () => {
        try {
            const [objectResponse, reminderResponse] =
                await Promise.all([
                    API.get("/objects"),
                    API.get("/reminders")
                ]);

            setObjects(
                Array.isArray(objectResponse.data)
                    ? objectResponse.data
                    : []
            );

            setReminders(
                Array.isArray(reminderResponse.data)
                    ? reminderResponse.data
                    : []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load reminders."
            );
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!objectId || !title.trim() || !remindAt) {
            setError("Please fill all required fields.");
            return;
        }

        if (new Date(remindAt) <= new Date()) {
            setError("Please select a future date and time.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/reminders", {
                objectId,
                title: title.trim(),
                message: message.trim(),
                remindAt
            });

            setSuccess(
                response.data.message ||
                "Reminder created successfully!"
            );

            setObjectId("");
            setTitle("");
            setMessage("");
            setRemindAt("");

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create reminder."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (id) => {
        try {
            await API.patch(`/reminders/${id}/complete`);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to complete reminder."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this reminder?")) {
            return;
        }

        try {
            await API.delete(`/reminders/${id}`);
            await fetchData();
            setSuccess("Reminder deleted successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete reminder."
            );
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    return (
        <div className="reminders-page">

            <nav className="reminder-navbar">
                <h2>⏰ My Reminders</h2>

                <button onClick={() => navigate("/dashboard")}>
                    ← Dashboard
                </button>
            </nav>

            <main className="reminder-content">

                <section className="reminder-form-card">

                    <h2>Create New Reminder</h2>

                    <p>
                        Set a date and time for your object reminder.
                    </p>

                    <form onSubmit={handleSubmit}>

                        <label>Select Object *</label>

                        <select
                            value={objectId}
                            onChange={(e) => setObjectId(e.target.value)}
                            required
                        >
                            <option value="">Choose an object</option>

                            {objects.map((item) => (
                                <option
                                    key={item._id}
                                    value={item._id}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>

                        <label>Reminder Title *</label>

                        <input
                            type="text"
                            placeholder="Example: Take my laptop"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />

                        <label>Reminder Message</label>

                        <textarea
                            placeholder="Enter reminder details..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows="3"
                        />

                        <label>Reminder Date & Time *</label>

                        <input
                            type="datetime-local"
                            value={remindAt}
                            onChange={(e) => setRemindAt(e.target.value)}
                            min={new Date(
                                Date.now() -
                                new Date().getTimezoneOffset() * 60000
                            ).toISOString().slice(0, 16)}
                            required
                        />

                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Saving..."
                                : "🔔 Save Reminder"}
                        </button>

                    </form>

                    {error && (
                        <p className="reminder-error">{error}</p>
                    )}

                    {success && (
                        <p className="reminder-success">{success}</p>
                    )}

                </section>

                <section className="reminder-list-section">

                    <h2>My Scheduled Reminders</h2>

                    {reminders.length === 0 ? (
                        <p>No reminders created yet.</p>
                    ) : (

                        <div className="reminder-list">

                            {reminders.map((item) => (

                                <div
                                    className="reminder-card"
                                    key={item._id}
                                >

                                    <h3>⏰ {item.title}</h3>

                                    <p>
                                        📦 Object:{" "}
                                        {item.object?.name || "Object"}
                                    </p>

                                    {item.message && (
                                        <p>{item.message}</p>
                                    )}

                                    <p>
                                        📅 {formatDate(item.remindAt)}
                                    </p>

                                    <p>
                                        Status:{" "}
                                        <strong>{item.status}</strong>
                                    </p>

                                    <div className="reminder-actions">

                                        {item.status !== "completed" && (
                                            <button
                                                onClick={() =>
                                                    handleComplete(item._id)
                                                }
                                            >
                                                ✓ Complete
                                            </button>
                                        )}

                                        <button
                                            onClick={() =>
                                                handleDelete(item._id)
                                            }
                                        >
                                            🗑 Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default Reminders;
