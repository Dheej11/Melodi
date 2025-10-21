import React, { useState } from "react";
import { X } from "lucide-react";

const AuthModal = ({
  authMode,
  setAuthMode,
  setCurrentUser,
  setIsLoggedIn,
  setShowAuthModal,
  setCurrentView,
}) => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    isPrivate: false,
  });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // Load existing users
    const users = JSON.parse(localStorage.getItem("musiclog_users") || "[]");
    setCurrentView("profile");

    if (authMode === "signup") {
      // Check if email already exists
      if (users.some((u) => u.email === formData.email)) {
        setError("An account with this email already exists.");
        return;
      }

      const friendCode = `${formData.username
        .substring(0, 2)
        .toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newUser = {
        id: Date.now(),
        username: formData.username,
        email: formData.email,
        password: formData.password, // In a real app, you'd hash this
        friendCode,
        isPrivate: formData.isPrivate,
        avatar: "bg-indigo-500",
        bio: "",
        joinedDate: new Date().toISOString(),
      };

      // Save new user
      const updatedUsers = [...users, newUser];
      localStorage.setItem("musiclog_users", JSON.stringify(updatedUsers));
      localStorage.setItem("musiclog_user", JSON.stringify(newUser));

      setCurrentUser(newUser);
      setIsLoggedIn(true);
      setShowAuthModal(false);
      setCurrentView("profile");
    } else {
      // LOGIN MODE
      const existingUser = users.find(
        (u) => u.email === formData.email && u.password === formData.password
      );

      if (!existingUser) {
        setError("Invalid email or password.");
        return;
      }

      localStorage.setItem("musiclog_user", JSON.stringify(existingUser));
      setCurrentUser(existingUser);
      setIsLoggedIn(true);
      setShowAuthModal(false);
      setCurrentView("profile");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl relative">
        <button
          onClick={() => setShowAuthModal(false)}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700"
        >
          <X size={22} />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          {authMode === "login" ? "Log In to MusicLog" : "Create Your Account"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {authMode === "signup" && (
            <input
              type="text"
              placeholder="Username"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              required
            />
          )}

          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            required
          />

          {authMode === "signup" && (
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isPrivate}
                onChange={(e) =>
                  setFormData({ ...formData, isPrivate: e.target.checked })
                }
                className="w-4 h-4"
              />
              Make my profile private
            </label>
          )}

          {error && (
            <p className="text-red-500 text-sm font-medium">{error}</p>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            {authMode === "login" ? "Log In" : "Sign Up"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            onClick={() =>
              setAuthMode(authMode === "login" ? "signup" : "login")
            }
            className="text-indigo-600 hover:underline text-sm"
          >
            {authMode === "login"
              ? "Don't have an account? Sign up"
              : "Already have an account? Log in"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
