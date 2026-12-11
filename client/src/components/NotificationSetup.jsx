
import React, { useState } from "react";
import API from "../api";

function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat(
        (4 - (base64String.length % 4)) % 4
    );

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map(char => char.charCodeAt(0))
    );
}

function NotificationSetup() {
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const enableNotifications = async () => {
        try {
            setLoading(true);
            setMessage("");

            if (!("serviceWorker" in navigator) ||
                !("PushManager" in window)) {
                throw new Error("Push notifications not supported.");
            }

            const permission = await Notification.requestPermission();

            if (permission !== "granted") {
                throw new Error("Please allow notifications.");
            }

            const registration =
                await navigator.serviceWorker.register("/service-worker.js");

            await navigator.serviceWorker.ready;

            const response = await API.get("/notifications/public-key");
            const publicKey = response.data.publicKey;

            let subscription =
                await registration.pushManager.getSubscription();

            if (!subscription) {
                subscription =
                    await registration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey:
                            urlBase64ToUint8Array(publicKey)
                    });
            }

            await API.post(
                "/notifications/subscribe",
                subscription.toJSON()
            );

            setMessage("Notifications enabled successfully!");

        } catch (error) {
            console.error(error);
            setMessage(
                error.response?.data?.message || error.message
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <button onClick={enableNotifications} disabled={loading}>
                {loading ? "Enabling..." : "🔔 Enable Reminders"}
            </button>
            <p>{message}</p>
        </div>
    );
}

export default NotificationSetup;
