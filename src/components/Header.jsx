import React from "react";
import { LogOut, User, Search } from "lucide-react";
import NotificationSystem from "./NotificationSystem";

const Header = ({
  searchQuery,
  setSearchQuery,
  isLoggedIn,
  currentUser,
  onLoginClick,
  onSignupClick,
  setCurrentView,
  setIsLoggedIn,
  setCurrentUser,
}) => {
  const handleLogout = () => {
    localStorage.removeItem("musiclog_user");
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentView("search");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setCurrentView("search");
    }
  };

  const handleSearchInputChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch(e);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
        {/* LOGO */}
        <h1
          className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500 cursor-pointer"
          onClick={() => setCurrentView("search")}
        >
          🎵 MusicLog
        </h1>

        {/* SEARCH BAR */}
        <form onSubmit={handleSearch} className="flex items-center bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-full w-64 transition-colors cursor-pointer">
          <Search 
            size={18} 
            className="text-gray-500 hover:text-indigo-500 transition-colors" 
            onClick={handleSearch}
          />
          <input
            type="text"
            placeholder="Search music..."
            className="bg-transparent ml-2 flex-1 focus:outline-none text-sm"
            value={searchQuery}
            onChange={handleSearchInputChange}
            onKeyDown={handleSearchKeyDown}
          />
        </form>

        {/* RIGHT SIDE BUTTONS */}
        <div className="flex items-center gap-4">
          {!isLoggedIn ? (
            <>
              <button
                onClick={onLoginClick}
                className="px-5 py-2 text-sm font-medium text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition"
              >
                Log In
              </button>
              <button
                onClick={onSignupClick}
                className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              <NotificationSystem currentUser={currentUser} />
              <button
                onClick={() => setCurrentView("profile")}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <User size={18} />
                {currentUser?.username || "Profile"}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 border border-red-500 rounded-lg hover:bg-red-50 transition"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
