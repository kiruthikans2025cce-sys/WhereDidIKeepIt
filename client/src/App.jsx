
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddObject from "./pages/AddObject";
import EditObject from "./pages/EditObject";
import ObjectDetails from "./pages/ObjectDetails";
import Profile from "./pages/Profile";
import Reminders from "./pages/Reminders";

import "./App.css";

// Check whether user is logged in
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* First Page - Register */}
        <Route
          path="/"
          element={<Navigate to="/register" replace />}
        />

        {/* Register Page */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* Login Page */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Add Object */}
        <Route
          path="/add-object"
          element={
            <ProtectedRoute>
              <AddObject />
            </ProtectedRoute>
          }
        />

        {/* Edit Object */}
        <Route
          path="/edit-object/:id"
          element={
            <ProtectedRoute>
              <EditObject />
            </ProtectedRoute>
          }
        />

        {/* Object Details */}
        <Route
          path="/object/:id"
          element={
            <ProtectedRoute>
              <ObjectDetails />
            </ProtectedRoute>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Reminder Page */}
        <Route
          path="/reminders"
          element={
            <ProtectedRoute>
              <Reminders />
            </ProtectedRoute>
          }
        />

        {/* Unknown URL */}
        <Route
          path="*"
          element={<Navigate to="/register" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
