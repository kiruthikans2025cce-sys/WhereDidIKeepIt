
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        name: "",
        email: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await API.get("/profile");

            setProfile({
                name: response.data.name || "",
                email: response.data.email || ""
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load profile"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            setSaving(true);

            const response = await API.put("/profile", {
                name: profile.name,
                email: profile.email
            });

            setProfile({
                name: response.data.user.name,
                email: response.data.user.email
            });

            const storedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...storedUser,
                    ...response.data.user
                })
            );

            setMessage("Profile updated successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Profile update failed"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    if (loading) {
        return <div className="profile-loading">Loading Profile...</div>;
    }

    return (
        <div className="profile-page">

            <div className="profile-card">

                <div className="profile-header">
                    <div className="profile-avatar">
                        {profile.name.charAt(0).toUpperCase()}
                    </div>

                    <h1>My Profile</h1>
                    <p>Manage your personal information</p>
                </div>

                {message && (
                    <div className="profile-success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="profile-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="profile-form-group">
                        <label>Full Name</label>

                        <input
                            type="text"
                            name="name"
                            value={profile.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="profile-form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            value={profile.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="profile-save-btn"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>

                </form>

                <div className="profile-actions">

                    <Link to="/dashboard" className="profile-back-btn">
                        Back to Dashboard
                    </Link>

                    <button
                        className="profile-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Profile;
