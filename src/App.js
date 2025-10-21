import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import AuthModal from './components/AuthModal';
import ReviewModal from './components/ReviewModal';
import Home from './pages/Home';
import Search from './pages/Search';
import Profile from './pages/Profile';
import Social from './pages/Social';

function App() {
  const [currentView, setCurrentView] = useState('home');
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

  // Load data from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('musiclog_user');
    const savedReviews = localStorage.getItem('musiclog_reviews');
    const savedFavorites = localStorage.getItem('musiclog_favorites');

    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
    }
    if (savedReviews) {
      setUserReviews(JSON.parse(savedReviews));
    }
    if (savedFavorites) {
      setUserFavorites(JSON.parse(savedFavorites));
    }
  }, []);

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
    <div className="min-h-screen bg-gray-50">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isLoggedIn={isLoggedIn}
        currentUser={currentUser}
        setCurrentView={setCurrentView}
        onLoginClick={handleLoginClick}
        onSignupClick={handleSignupClick}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          <Sidebar
            currentView={currentView}
            setCurrentView={setCurrentView}
            isLoggedIn={isLoggedIn}
            setIsLoggedIn={setIsLoggedIn}
          />

          <main className="flex-1">
            {currentView === 'home' && <Home isLoggedIn={isLoggedIn} activityFeed={activityFeed} />}
            {currentView === 'search' && (
              <Search
                searchQuery={searchQuery}
                isLoggedIn={isLoggedIn}
                setSelectedItem={setSelectedItem}
                setShowReviewModal={setShowReviewModal}
              />
            )}
            {currentView === 'profile' && isLoggedIn && (
              <Profile
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                userReviews={userReviews}
              />
            )}
            {currentView === 'social' && isLoggedIn && <Social />}
            {!isLoggedIn && currentView === 'profile' && (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">Please log in to view your profile</p>
                <button
                  onClick={handleLoginClick}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  Log In
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {showAuthModal && (
        <AuthModal
          authMode={authMode}
          setAuthMode={setAuthMode}
          setCurrentUser={setCurrentUser}
          setIsLoggedIn={setIsLoggedIn}
          setShowAuthModal={setShowAuthModal}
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
        />
      )}
    </div>
  );
}

export default App;