
import "./index.css";
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import AuthModal from './components/AuthModal';
import ReviewModal from './components/ReviewModal';
import Search from './pages/Search';
import Profile from './pages/Profile';
import Social from './pages/Social';
import Settings from './pages/Settings';

function App() {
  const [currentView, setCurrentView] = useState('search');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [userReviews, setUserReviews] = useState([]);
  const [userFavorites, setUserFavorites] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);
  const [refreshReviews, setRefreshReviews] = useState(false);


  // Load data from localStorage on mount
  const loadUserData = (user) => {
    const allReviews = JSON.parse(localStorage.getItem("musiclog_reviews") || "{}");
    const allFavorites = JSON.parse(localStorage.getItem("musiclog_favorites") || "{}");

    setUserReviews(allReviews[user.id] || []);
    setUserFavorites(allFavorites[user.id] || []);
  };
  
  useEffect(() => {
    const savedUser = localStorage.getItem("musiclog_user");

    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      setIsLoggedIn(true);
      loadUserData(user);
    }
  }, []);

  useEffect(() => {
    if (currentUser && isLoggedIn) {
      loadUserData(currentUser);
    } else {
      setUserReviews([]);
      setUserFavorites([]);
    }
}, [currentUser, isLoggedIn]);


  useEffect(() => {
    if (isLoggedIn) {
      const mockActivity = [
        { id: 1, user: "rock_enthusiast", action: "rated", item: "Bohemian Rhapsody", rating: 9.5, time: "2 hours ago" },
        { id: 2, user: "jazz_vibes", action: "reviewed", item: "Imagine", rating: 8.0, time: "5 hours ago" },
        { id: 3, user: "music_lover_42", action: "favorited", item: "Hotel California", time: "1 day ago" },
      ];
      setActivityFeed(mockActivity);
    }
  }, [isLoggedIn]);

  const handleLoginClick = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const handleSignupClick = () => {
    setAuthMode('signup');
    setShowAuthModal(true);
  };

  return (
     <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isLoggedIn={isLoggedIn}
          currentUser={currentUser}
          setCurrentView={setCurrentView}
          onLoginClick={handleLoginClick}
          onSignupClick={handleSignupClick}
          setIsLoggedIn={setIsLoggedIn}
          setCurrentUser={setCurrentUser}
        />


        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            currentView={currentView}
            setCurrentView={setCurrentView}
            isLoggedIn={isLoggedIn}
            setIsLoggedIn={setIsLoggedIn}
            setSearchQuery={setSearchQuery}
            className="w-64 bg-white/70 backdrop-blur-md shadow-lg border-r border-gray-200"
          />

          <main className="flex-1 overflow-y-auto px-8 py-10">
            {currentView === "search" && (
              <Search
                searchQuery={searchQuery}
                isLoggedIn={isLoggedIn}
                setSelectedItem={setSelectedItem}
                setShowReviewModal={setShowReviewModal}
                currentUser={currentUser}
                refreshReviews={refreshReviews}
                setRefreshReviews={setRefreshReviews}
              />
            )}
            {currentView === "profile" && isLoggedIn && (
              <Profile
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                userReviews={userReviews}
                refreshReviews={refreshReviews}
                setRefreshReviews={setRefreshReviews}
              />
            )}
            {currentView === "social" && isLoggedIn && <Social currentUser={currentUser} />}
            {currentView === "settings" && isLoggedIn && (
              <Settings currentUser={currentUser} setCurrentUser={setCurrentUser} />
            )}
            {!isLoggedIn && currentView === "profile" && (
              <div className="flex flex-col items-center justify-center py-24 text-center text-gray-600">
                <p className="text-lg mb-6">Please log in to view your profile</p>
                <button
                  onClick={handleLoginClick}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition shadow-md"
                >
                  Log In
                </button>
              </div>
            )}
            {!isLoggedIn && currentView === "settings" && (
              <div className="flex flex-col items-center justify-center py-24 text-center text-gray-600">
                <p className="text-lg mb-6">Please log in to access settings</p>
                <button
                  onClick={handleLoginClick}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition shadow-md"
                >
                  Log In
                </button>
              </div>
            )}
          </main>
        </div>

        {showAuthModal && (
          <AuthModal
            authMode={authMode}
            setAuthMode={setAuthMode}
            setCurrentUser={setCurrentUser}
            setIsLoggedIn={setIsLoggedIn}
            setShowAuthModal={setShowAuthModal}
            setCurrentView={setCurrentView}
          />
        )}
        {showReviewModal && (
          <ReviewModal
            selectedItem={selectedItem}
            setSelectedItem={setSelectedItem}
            setShowReviewModal={setShowReviewModal}
            userReviews={userReviews}
            setUserReviews={setUserReviews}
            userFavorites={userFavorites}
            setUserFavorites={setUserFavorites}
            currentUser={currentUser}
            setRefreshReviews={setRefreshReviews}
          />
        )}
      </div>

  );
}

export default App;