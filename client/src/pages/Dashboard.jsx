
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import { useLanguage } from "../LanguageContext";
import NotificationSetup from "../components/NotificationSetup";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const { language, changeLanguage, t } = useLanguage();

  const [objects, setObjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Voice search states
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  // FETCH OBJECTS
  const fetchObjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/objects");

      setObjects(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || t("loadFailed")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchObjects();
  }, []);

  // VOICE SEARCH
  const handleVoiceSearch = () => {
    setVoiceError("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice search is not supported. Please use Google Chrome."
      );
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognition();

    recognition.lang =
      language === "ta"
        ? "ta-IN"
        : language === "hi"
        ? "hi-IN"
        : "en-IN";

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceError("");
    };

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0].transcript.trim();

      const cleanedText = transcript
        .replace(
          /^(where is my|where did i keep|where have i kept|find|search for|show me)\s+/i,
          ""
        )
        .replace(
          /^(எங்கே இருக்கிறது|எங்கே வைத்தேன்|எங்கே வைத்திருக்கிறேன்|தேடு|காட்டு)\s*/i,
          ""
        )
        .replace(
          /^(मेरा|मेरी|मेरे)\s+/i,
          ""
        )
        .trim();

      setSearch(cleanedText || transcript);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setVoiceError(
          "Microphone permission denied. Please allow microphone access."
        );
      } else if (event.error === "no-speech") {
        setVoiceError("No speech detected. Please try again.");
      } else {
        setVoiceError("Voice search failed. Please try again.");
      }

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err) {
      setIsListening(false);
      setVoiceError("Unable to start voice search. Try again.");
    }
  };

  // STOP VOICE SEARCH
  const stopVoiceSearch = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    setIsListening(false);
  };

  // SEARCH
  const filteredObjects = objects.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(searchText) ||
      item.category?.toLowerCase().includes(searchText) ||
      item.location?.toLowerCase().includes(searchText)
    );
  });

  // STATISTICS
  const favoriteCount = objects.filter(
    (item) => item.isFavorite
  ).length;

  const locationCount = new Set(
    objects.map((item) => item.location?.toLowerCase())
  ).size;

  // FAVORITE
  const handleFavorite = async (id) => {
    try {
      const response = await API.patch(
        `/objects/${id}/favorite`
      );

      setObjects((previous) =>
        previous.map((item) =>
          item._id === id ? response.data.object : item
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message || t("favoriteFailed")
      );
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      t("deleteConfirm")
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/objects/${id}`);

      setObjects((previous) =>
        previous.filter((item) => item._id !== id)
      );

      alert(t("deleted"));
    } catch (err) {
      alert(
        err.response?.data?.message || t("deleteFailed")
      );
    }
  };

  // LOGOUT
  const handleLogout = () => {
    stopVoiceSearch();

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="dashboard">

      {/* NAVBAR */}
      <nav className="navbar">

        <h2>📦 WhereDidIKeepIt</h2>

        <div className="nav-links">

          <span onClick={() => navigate("/dashboard")}>
            {t("dashboard")}
          </span>

          <span onClick={() => navigate("/profile")}>
            {t("profile")}
          </span>

          {/* REMINDER NAVIGATION */}
          <span onClick={() => navigate("/reminders")}>
            ⏰ Reminders
          </span>

          {/* LANGUAGE SELECTOR */}
          <select
            className="language-select"
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
          >
            <option value="en">🇬🇧 English</option>
            <option value="ta">🇮🇳 தமிழ்</option>
            <option value="hi">🇮🇳 हिन्दी</option>
          </select>

          <button onClick={handleLogout}>
            {t("logout")}
          </button>

        </div>
      </nav>

      <main className="dashboard-content">

        {/* WELCOME */}
        <section className="welcome-section">

          <div>
            <h1>
              {t("welcome")}, {user?.name || "User"}! 👋
            </h1>

            <p>{t("welcomeText")}</p>
          </div>

          <button
            className="add-button"
            onClick={() => navigate("/add-object")}
          >
            + {t("addObject")}
          </button>

        </section>

        {/* NOTIFICATION SETUP */}
        <section className="notification-section">
          <h3>⏰ Reminder Notifications</h3>
          <p>Enable notifications to receive your reminders.</p>
          <NotificationSetup />
        </section>

        {/* STATISTICS */}
        <section className="stats">

          <div className="stat-card">
            <h3>📦 {t("totalObjects")}</h3>
            <h1>{objects.length}</h1>
          </div>

          <div className="stat-card">
            <h3>⭐ {t("favorites")}</h3>
            <h1>{favoriteCount}</h1>
          </div>

          <div className="stat-card">
            <h3>📍 {t("locations")}</h3>
            <h1>{locationCount}</h1>
          </div>

        </section>

        {/* OBJECT SECTION */}
        <section className="objects-section">

          <div className="section-heading">
            <h2>{t("myObjects")}</h2>
            <p>{t("findObjects")}</p>
          </div>

          {/* SEARCH + VOICE SEARCH */}
          <div className="search-container">

            <input
              type="text"
              placeholder={`🔍 ${t("search")}`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-box"
            />

            <button
              type="button"
              className={`voice-search-btn ${
                isListening ? "listening" : ""
              }`}
              onClick={
                isListening
                  ? stopVoiceSearch
                  : handleVoiceSearch
              }
              title="Voice Search"
            >
              {isListening ? "⏹ Stop" : "🎤 Voice"}
            </button>

          </div>

          {isListening && (
            <p className="voice-status">
              🎙️ Listening... Speak now!
            </p>
          )}

          {voiceError && (
            <p className="voice-error">
              {voiceError}
            </p>
          )}

          {/* LOADING */}
          {loading && (
            <p className="status-message">
              {t("loading")}
            </p>
          )}

          {/* ERROR */}
          {!loading && error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {/* OBJECT GRID */}
          {!loading && !error && (
            <div className="object-grid">

              {filteredObjects.length > 0 ? (

                filteredObjects.map((item) => (

                  <div
                    className="object-card"
                    key={item._id}
                  >

                    <div className="object-icon">
                      {item.icon || "📦"}
                    </div>

                    <h3>{item.name}</h3>

                    <p>
                      {t("category")}: {item.category}
                    </p>

                    <p>
                      📍 {item.location}
                    </p>

                    {item.notes && (
                      <p>
                        {t("notes")}: {item.notes}
                      </p>
                    )}

                    {/* ACTION BUTTONS */}
                    <div className="object-actions">

                      <button
                        className="view-btn"
                        onClick={() =>
                          navigate(`/object/${item._id}`)
                        }
                      >
                        👁 {t("view")}
                      </button>

                      <button
                        className="edit-btn"
                        onClick={() =>
                          navigate(`/edit-object/${item._id}`)
                        }
                      >
                        ✏️ {t("edit")}
                      </button>

                      <button
                        className="favorite-btn"
                        onClick={() =>
                          handleFavorite(item._id)
                        }
                      >
                        {item.isFavorite
                          ? `⭐ ${t("remove")}`
                          : `☆ ${t("favorite")}`}
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          handleDelete(item._id)
                        }
                      >
                        🗑 {t("delete")}
                      </button>

                    </div>

                  </div>

                ))

              ) : (

                <p className="empty-message">
                  {t("noObjects")}
                </p>

              )}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
