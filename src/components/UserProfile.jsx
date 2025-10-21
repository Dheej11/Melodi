import React, { useState, useEffect } from 'react';
import { ArrowLeft, UserPlus, Check, X, Lock, Globe, Star, Heart } from 'lucide-react';
import StarRating from './StarRating';

const UserProfile = ({ user, currentUser, onBack, onFollow, onUnfollow, onAcceptFollow, onRejectFollow }) => {
  const [userReviews, setUserReviews] = useState([]);
  const [userFavorites, setUserFavorites] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followRequestSent, setFollowRequestSent] = useState(false);
  const [pendingFollowRequest, setPendingFollowRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, [user]);

  const loadUserData = () => {
    if (!user) return;
    
    setLoading(true);
    
    // Load user's reviews
    const allReviews = JSON.parse(localStorage.getItem("musiclog_reviews") || "{}");
    const reviews = allReviews[user.id] || [];
    setUserReviews(reviews);

    // Load user's favorites
    const allFavorites = JSON.parse(localStorage.getItem("musiclog_favorites") || "{}");
    const favorites = allFavorites[user.id] || [];
    setUserFavorites(favorites);

    // Check if current user is following this user
    if (currentUser) {
      const currentUserFriends = JSON.parse(localStorage.getItem(`musiclog_friends_${currentUser.id}`) || '[]');
      setIsFollowing(currentUserFriends.some(friend => friend.id === user.id));

      // Check if there's a pending follow request
      const followRequests = JSON.parse(localStorage.getItem(`musiclog_follow_requests_${user.id}`) || '[]');
      const pendingRequest = followRequests.find(req => req.fromUserId === currentUser.id);
      setPendingFollowRequest(pendingRequest);
      setFollowRequestSent(!!pendingRequest);
    }

    setLoading(false);
  };

  const handleFollow = () => {
    if (!currentUser) return;
    
    if (user.isPrivate) {
      // Send follow request for private users
      const followRequest = {
        id: Date.now(),
        fromUserId: currentUser.id,
        fromUsername: currentUser.username,
        toUserId: user.id,
        toUsername: user.username,
        status: 'pending',
        timestamp: new Date().toISOString()
      };

      const existingRequests = JSON.parse(localStorage.getItem(`musiclog_follow_requests_${user.id}`) || '[]');
      existingRequests.push(followRequest);
      localStorage.setItem(`musiclog_follow_requests_${user.id}`, JSON.stringify(existingRequests));

      setFollowRequestSent(true);
      setPendingFollowRequest(followRequest);
    } else {
      // Direct follow for public users
      const newFriend = {
        id: user.id,
        username: user.username,
        avatar: user.avatar || "bg-indigo-500",
        joinedDate: user.joinedDate,
        isPrivate: user.isPrivate || false
      };

      const currentUserFriends = JSON.parse(localStorage.getItem(`musiclog_friends_${currentUser.id}`) || '[]');
      currentUserFriends.push(newFriend);
      localStorage.setItem(`musiclog_friends_${currentUser.id}`, JSON.stringify(currentUserFriends));

      setIsFollowing(true);
    }

    if (onFollow) onFollow(user);
  };

  const handleUnfollow = () => {
    if (!currentUser) return;
    
    const currentUserFriends = JSON.parse(localStorage.getItem(`musiclog_friends_${currentUser.id}`) || '[]');
    const updatedFriends = currentUserFriends.filter(friend => friend.id !== user.id);
    localStorage.setItem(`musiclog_friends_${currentUser.id}`, JSON.stringify(updatedFriends));

    setIsFollowing(false);
    if (onUnfollow) onUnfollow(user);
  };

  const handleAcceptFollow = () => {
    if (!pendingFollowRequest) return;
    
    // Add to friends
    const newFriend = {
      id: pendingFollowRequest.fromUserId,
      username: pendingFollowRequest.fromUsername,
      avatar: "bg-indigo-500",
      joinedDate: new Date().toISOString(),
      isPrivate: false
    };

    const currentUserFriends = JSON.parse(localStorage.getItem(`musiclog_friends_${currentUser.id}`) || '[]');
    currentUserFriends.push(newFriend);
    localStorage.setItem(`musiclog_friends_${currentUser.id}`, JSON.stringify(currentUserFriends));

    // Remove from follow requests
    const followRequests = JSON.parse(localStorage.getItem(`musiclog_follow_requests_${currentUser.id}`) || '[]');
    const updatedRequests = followRequests.filter(req => req.id !== pendingFollowRequest.id);
    localStorage.setItem(`musiclog_follow_requests_${currentUser.id}`, JSON.stringify(updatedRequests));

    setPendingFollowRequest(null);
    if (onAcceptFollow) onAcceptFollow(pendingFollowRequest);
  };

  const handleRejectFollow = () => {
    if (!pendingFollowRequest) return;
    
    // Remove from follow requests
    const followRequests = JSON.parse(localStorage.getItem(`musiclog_follow_requests_${currentUser.id}`) || '[]');
    const updatedRequests = followRequests.filter(req => req.id !== pendingFollowRequest.id);
    localStorage.setItem(`musiclog_follow_requests_${currentUser.id}`, JSON.stringify(updatedRequests));

    setPendingFollowRequest(null);
    if (onRejectFollow) onRejectFollow(pendingFollowRequest);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">User Profile</h1>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-6">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold ${user.avatar || "bg-indigo-500"}`}>
            {user.username.charAt(0).toUpperCase()}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold text-gray-800">{user.username}</h2>
              {user.isPrivate ? (
                <div className="flex items-center gap-1 text-gray-500">
                  <Lock size={16} />
                  <span className="text-sm">Private</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-green-500">
                  <Globe size={16} />
                  <span className="text-sm">Public</span>
                </div>
              )}
            </div>
            <p className="text-gray-500 text-sm mb-4">
              Member since {new Date(user.joinedDate).toLocaleDateString()}
            </p>
            {user.bio && (
              <p className="text-gray-700 italic">{user.bio}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {currentUser && currentUser.id !== user.id && (
              <>
                {pendingFollowRequest ? (
                  <div className="flex gap-2">
                    <button
                      onClick={handleAcceptFollow}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <Check size={16} />
                      Accept
                    </button>
                    <button
                      onClick={handleRejectFollow}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                    >
                      <X size={16} />
                      Reject
                    </button>
                  </div>
                ) : isFollowing ? (
                  <button
                    onClick={handleUnfollow}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                  >
                    <X size={16} />
                    Unfollow
                  </button>
                ) : followRequestSent ? (
                  <button
                    disabled
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg cursor-not-allowed"
                  >
                    <UserPlus size={16} />
                    Request Sent
                  </button>
                ) : (
                  <button
                    onClick={handleFollow}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                  >
                    <UserPlus size={16} />
                    {user.isPrivate ? 'Request to Follow' : 'Follow'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6 text-center">
          <div className="text-2xl font-bold text-indigo-600">{userReviews.length}</div>
          <div className="text-sm text-gray-500">Reviews</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 text-center">
          <div className="text-2xl font-bold text-green-600">{userFavorites.length}</div>
          <div className="text-sm text-gray-500">Favorites</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {userReviews.length > 0 ? (userReviews.reduce((sum, review) => sum + review.rating, 0) / userReviews.length).toFixed(1) : '0.0'}
          </div>
          <div className="text-sm text-gray-500">Avg Rating</div>
        </div>
      </div>

      {/* Recent Reviews */}
      {userReviews.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Reviews</h3>
          <div className="space-y-4">
            {userReviews.slice(0, 5).map((review) => (
              <div key={review.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-16 h-16 rounded-md bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                  {review.itemTitle.charAt(0)}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{review.itemTitle}</h4>
                  <p className="text-sm text-gray-600">{review.itemArtist}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <StarRating rating={review.rating} size={16} interactive={false} />
                    <span className="text-sm text-gray-500">{review.rating}/10</span>
                  </div>
                  {review.review && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">"{review.review}"</p>
                  )}
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(review.date).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500">No reviews yet</p>
        </div>
      )}

      {/* Favorites */}
      {userFavorites.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Favorites</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {userFavorites.slice(0, 8).map((fav) => (
              <div key={fav.id} className="flex flex-col items-center bg-gray-50 p-4 rounded-xl">
                {fav.cover && (
                  <img
                    src={fav.cover}
                    alt={fav.title}
                    className="rounded-lg w-16 h-16 object-cover mb-2"
                  />
                )}
                <h4 className="text-sm font-medium text-gray-800 text-center truncate w-full">
                  {fav.title}
                </h4>
                <p className="text-xs text-gray-500">{fav.artist}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
