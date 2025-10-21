import React, { useEffect, useState } from "react";
import StarRating from "../components/StarRating";
import { Pencil, X } from "lucide-react";

const Profile = ({ currentUser, setCurrentUser, userReviews, refreshReviews, setRefreshReviews }) => {
  const [favorites, setFavorites] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editedBio, setEditedBio] = useState(currentUser?.bio || "");
  const [localUserReviews, setLocalUserReviews] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);

  // ✅ Load user's favorites
  useEffect(() => {
    if (!currentUser) return;
    const allFavorites = JSON.parse(
      localStorage.getItem("musiclog_favorites") || "{}"
    );
    setFavorites(allFavorites[currentUser.id] || []);
  }, [currentUser]);

  // ✅ Load user's reviews from localStorage (similar to Search component)
  useEffect(() => {
    if (!currentUser) return;
    const allReviews = JSON.parse(localStorage.getItem("musiclog_reviews") || "{}");
    setLocalUserReviews(allReviews[currentUser.id] || []);
  }, [currentUser, refreshReviews]);

  // ✅ Initialize local reviews with prop data on first load
  useEffect(() => {
    if (userReviews && userReviews.length > 0 && localUserReviews.length === 0) {
      setLocalUserReviews(userReviews);
    }
  }, [userReviews, localUserReviews.length]);

  // ✅ Load following/followers data
  useEffect(() => {
    if (!currentUser) return;
    
    // Load following list
    const followingData = JSON.parse(localStorage.getItem(`musiclog_following_${currentUser.id}`) || '[]');
    setFollowing(followingData);
    
    // Load followers list
    const followersData = JSON.parse(localStorage.getItem(`musiclog_followers_${currentUser.id}`) || '[]');
    setFollowers(followersData);
  }, [currentUser]);

  // ✅ Save edited bio
  const handleSaveBio = () => {
    const updatedUser = { ...currentUser, bio: editedBio };
    setCurrentUser(updatedUser);

    // Update localStorage
    localStorage.setItem("musiclog_user", JSON.stringify(updatedUser));

    // Update user in all users array
    const allUsers = JSON.parse(localStorage.getItem("musiclog_users") || "[]");
    const updatedUsers = allUsers.map((u) =>
      u.id === updatedUser.id ? updatedUser : u
    );
    localStorage.setItem("musiclog_users", JSON.stringify(updatedUsers));

    setShowEditModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("musiclog_user");
    setCurrentUser(null);
    window.location.reload();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* ---- PROFILE HEADER ---- */}
      <section className="bg-white rounded-2xl shadow-sm p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 flex-1">
          {/* Avatar */}
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold ${
              localStorage.getItem(`musiclog_profile_image_${currentUser?.id}`) || 
              currentUser?.avatar || 
              "bg-indigo-500"
            }`}
          >
            {currentUser?.username?.charAt(0).toUpperCase()}
          </div>

          {/* User Info */}
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-3xl font-bold text-gray-800">
              {currentUser?.username}
            </h1>
            <p className="text-gray-500 text-sm">
              Member since{" "}
              {new Date(currentUser?.joinedDate).toLocaleDateString()}
            </p>
            {currentUser?.friendCode && (
              <p className="text-gray-400 text-sm">
                Friend Code:{" "}
                <span className="font-mono">{currentUser.friendCode}</span>
              </p>
            )}

            {/* Bio merged here */}
            <p className="mt-3 text-gray-700 min-h-[2rem] italic">
              {currentUser?.bio
                ? currentUser.bio
                : "No bio yet — add something about yourself!"}
            </p>
            
            {/* Stats */}
            <div className="flex items-center gap-6 mt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{localUserReviews.length}</div>
                <div className="text-sm text-gray-500">Reviews</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{favorites.length}</div>
                <div className="text-sm text-gray-500">Favorites</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{following.length}</div>
                <div className="text-sm text-gray-500">Following</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{followers.length}</div>
                <div className="text-sm text-gray-500">Followers</div>
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3 text-right">
          <button
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 transition"
          >
            <Pencil size={16} /> Edit Profile
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm font-medium"
          >
            Log Out
          </button>
        </div>
      </section>

      {/* ---- REVIEWS ---- */}
      <section className="bg-white rounded-2xl shadow-sm p-8">
        <h2 className="text-xl font-semibold mb-5">Your Reviews</h2>
        {localUserReviews.length === 0 ? (
          <p className="text-gray-500 italic text-center py-8">
            You haven't reviewed any songs yet. Search for one to get started!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {localUserReviews.map((review) => (
              <div
                key={review.id}
                className="p-5 border border-gray-100 rounded-xl bg-white shadow-sm hover:shadow-md transition"
              >
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-800">
                    {review.itemTitle}
                  </h3>
                  <p className="text-sm text-gray-500">{review.itemArtist}</p>
                </div>
                <StarRating
                  rating={review.rating}
                  size={18}
                  interactive={false}
                />
                <p className="text-sm text-gray-600 mt-3 line-clamp-3">
                  {review.review || "No written review"}
                </p>
                <p className="text-xs text-gray-400 mt-3">
                  {new Date(review.date).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---- FAVORITES ---- */}
      <section className="bg-white rounded-2xl shadow-sm p-8">
        <h2 className="text-xl font-semibold mb-5">Favorites</h2>
        {favorites.length === 0 ? (
          <p className="text-gray-500 italic text-center py-8">
            You haven’t added any favorites yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="flex flex-col items-center bg-gray-50 p-4 rounded-xl hover:bg-gray-100 transition"
              >
                {fav.cover && (
                  <img
                    src={fav.cover}
                    alt={fav.title}
                    className="rounded-lg w-24 h-24 object-cover mb-3"
                  />
                )}
                <h4 className="text-sm font-medium text-gray-800 text-center">
                  {fav.title}
                </h4>
                <p className="text-xs text-gray-500">{fav.artist}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---- EDIT PROFILE MODAL ---- */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-bold mb-4 text-gray-800">
              Edit Profile
            </h2>

            <label className="block text-sm font-medium mb-2 text-gray-700">
              Bio
            </label>
            <textarea
              value={editedBio}
              onChange={(e) => setEditedBio(e.target.value)}
              placeholder="Tell people about your music taste..."
              className="w-full border rounded-lg p-3 h-32 focus:ring-2 focus:ring-indigo-500"
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBio}
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
