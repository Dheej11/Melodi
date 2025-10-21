import React, { useState, useEffect } from 'react';
import { MOCK_USERS } from '../data/mock';
import UserCard from '../components/UserCard';
import UserProfile from '../components/UserProfile';
import { Users, UserPlus, Clock, Star, Heart, Search, UserCheck } from 'lucide-react';

const Social = ({ currentUser }) => {
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [followRequests, setFollowRequests] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [activeTab, setActiveTab] = useState('activity');
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Load user's following/followers and activity
  useEffect(() => {
    if (!currentUser) return;
    
    // Load following from localStorage
    const savedFollowing = JSON.parse(localStorage.getItem(`musiclog_following_${currentUser.id}`) || '[]');
    setFollowing(savedFollowing);
    
    // Load followers from localStorage
    const savedFollowers = JSON.parse(localStorage.getItem(`musiclog_followers_${currentUser.id}`) || '[]');
    setFollowers(savedFollowers);
    
    // Load follow requests (for private users)
    const savedFollowRequests = JSON.parse(localStorage.getItem(`musiclog_follow_requests_${currentUser.id}`) || '[]');
    setFollowRequests(savedFollowRequests);
    
    // Generate mock recent activity
    const mockActivity = [
      { id: 1, user: "music_lover_42", action: "reviewed", item: "Bohemian Rhapsody", rating: 9.5, time: "2 hours ago", avatar: "bg-blue-500" },
      { id: 2, user: "jazz_vibes", action: "favorited", item: "Blue in Green", time: "4 hours ago", avatar: "bg-green-500" },
      { id: 3, user: "rock_enthusiast", action: "reviewed", item: "Stairway to Heaven", rating: 10, time: "6 hours ago", avatar: "bg-red-500" },
      { id: 4, user: "pop_fan_99", action: "reviewed", item: "Anti-Hero", rating: 8.5, time: "1 day ago", avatar: "bg-purple-500" },
      { id: 5, user: "indie_music", action: "favorited", item: "Motion Sickness", time: "2 days ago", avatar: "bg-yellow-500" },
    ];
    setRecentActivity(mockActivity);
  }, [currentUser]);

  // Search users by username or friend code
  useEffect(() => {
    if (!searchUserQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const query = searchUserQuery.toLowerCase();
    
    const results = MOCK_USERS.filter(user => 
      user.username.toLowerCase().includes(query) ||
      user.friendCode.toLowerCase().includes(query)
    );
    
    setSearchResults(results);
    setIsSearching(false);
  }, [searchUserQuery]);

  const handleFollow = (user) => {
    if (!currentUser) return;
    
    if (user.isPrivate) {
      // Send follow request for private users
      const newRequest = {
        id: Date.now(),
        fromUserId: currentUser.id,
        fromUsername: currentUser.username,
        toUserId: user.id,
        toUsername: user.username,
        status: 'pending',
        timestamp: new Date().toISOString()
      };
      
      setFollowRequests(prev => [...prev, newRequest]);
      localStorage.setItem(`musiclog_follow_requests_${user.id}`, JSON.stringify([...followRequests, newRequest]));
      
      // Add notification
      const { addNotification } = require('../components/NotificationSystem');
      addNotification(user, {
        type: 'follow_request',
        message: `${currentUser.username} wants to follow you`
      });
      
      alert(`Follow request sent to ${user.username}!`);
    } else {
      // Direct follow for public users
      const newFollowing = {
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        joinedDate: user.joinedDate,
        isPrivate: user.isPrivate
      };
      
      setFollowing(prev => [...prev, newFollowing]);
      localStorage.setItem(`musiclog_following_${currentUser.id}`, JSON.stringify([...following, newFollowing]));
      
      // Add to their followers
      const newFollower = {
        id: currentUser.id,
        username: currentUser.username,
        avatar: currentUser.avatar,
        joinedDate: currentUser.joinedDate,
        isPrivate: currentUser.isPrivate
      };
      
      const userFollowers = JSON.parse(localStorage.getItem(`musiclog_followers_${user.id}`) || '[]');
      localStorage.setItem(`musiclog_followers_${user.id}`, JSON.stringify([...userFollowers, newFollower]));
      
      // Add notification
      const { addNotification } = require('../components/NotificationSystem');
      addNotification(user, {
        type: 'new_follower',
        message: `${currentUser.username} started following you`
      });
    }
  };

  const handleUnfollow = (user) => {
    if (!currentUser) return;
    
    // Remove from following
    setFollowing(prev => prev.filter(f => f.id !== user.id));
    localStorage.setItem(`musiclog_following_${currentUser.id}`, JSON.stringify(following.filter(f => f.id !== user.id)));
    
    // Remove from their followers
    const userFollowers = JSON.parse(localStorage.getItem(`musiclog_followers_${user.id}`) || '[]');
    localStorage.setItem(`musiclog_followers_${user.id}`, JSON.stringify(userFollowers.filter(f => f.id !== currentUser.id)));
  };

  const handleAcceptRequest = (requestId) => {
    const request = followRequests.find(r => r.id === requestId);
    if (!request) return;
    
    // Add to following
    const newFollowing = {
      id: request.fromUserId,
      username: request.fromUsername,
      avatar: "bg-indigo-500",
      joinedDate: new Date().toISOString(),
      isPrivate: false
    };
    
    setFollowing(prev => [...prev, newFollowing]);
    setFollowRequests(prev => prev.filter(r => r.id !== requestId));
    
    // Add to their followers
    const newFollower = {
      id: currentUser.id,
      username: currentUser.username,
      avatar: currentUser.avatar,
      joinedDate: currentUser.joinedDate,
      isPrivate: currentUser.isPrivate
    };
    
    setFollowers(prev => [...prev, newFollower]);
    
    // Update localStorage
    localStorage.setItem(`musiclog_following_${currentUser.id}`, JSON.stringify([...following, newFollowing]));
    localStorage.setItem(`musiclog_followers_${currentUser.id}`, JSON.stringify([...followers, newFollower]));
    localStorage.setItem(`musiclog_follow_requests_${currentUser.id}`, JSON.stringify(followRequests.filter(r => r.id !== requestId)));
    
    // Add notification
    const { addNotification } = require('../components/NotificationSystem');
    addNotification({ id: request.fromUserId }, {
      type: 'follow_accepted',
      message: `${currentUser.username} accepted your follow request`
    });
  };

  const handleRejectRequest = (requestId) => {
    setFollowRequests(prev => prev.filter(r => r.id !== requestId));
    localStorage.setItem(`musiclog_follow_requests_${currentUser.id}`, JSON.stringify(followRequests.filter(r => r.id !== requestId)));
  };

  const handleViewProfile = (user) => {
    setSelectedUser(user);
  };

  const isFollowing = (userId) => {
    return following.some(user => user.id === userId);
  };

  const hasFollowRequestSent = (userId) => {
    // Check if current user has sent a follow request to this user
    const followRequests = JSON.parse(localStorage.getItem(`musiclog_follow_requests_${userId}`) || '[]');
    return followRequests.some(req => req.fromUserId === currentUser?.id);
  };

  const filteredUsers = MOCK_USERS.filter(user => 
    user.username.toLowerCase().includes(searchUserQuery.toLowerCase()) &&
    !following.some(followingUser => followingUser.username === user.username)
  );

  // If viewing a user profile, show the profile component
  if (selectedUser) {
    return (
      <UserProfile
        user={selectedUser}
        currentUser={currentUser}
        onBack={() => setSelectedUser(null)}
        onFollow={handleFollow}
        onUnfollow={handleUnfollow}
        onAcceptFollow={handleAcceptRequest}
        onRejectFollow={handleRejectRequest}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Social</h1>
        <p className="text-gray-600">Connect with friends and discover new music together</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="flex border-b border-gray-200">
          {[
            { key: 'activity', label: 'Recent Activity', icon: Clock },
            { key: 'following', label: 'Following', icon: Users },
            { key: 'followers', label: 'Followers', icon: UserCheck },
            { key: 'requests', label: 'Follow Requests', icon: UserPlus },
            { key: 'discover', label: 'Discover', icon: Search }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition ${
                activeTab === key
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Recent Activity Tab */}
          {activeTab === 'activity' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h3>
              {recentActivity.map(activity => (
                <div key={activity.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${activity.avatar}`}>
                    {activity.user.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-800">
                      <span className="font-medium">{activity.user}</span> {activity.action} 
                      <span className="font-medium"> {activity.item}</span>
                      {activity.rating && <span className="text-indigo-600"> ({activity.rating}/10)</span>}
                    </p>
                    <p className="text-sm text-gray-500">{activity.time}</p>
                  </div>
                  {activity.action === 'reviewed' && (
                    <Star className="text-yellow-500" size={20} />
                  )}
                  {activity.action === 'favorited' && (
                    <Heart className="text-red-500" size={20} />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Following Tab */}
          {activeTab === 'following' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Following ({following.length})</h3>
              {following.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {following.map(user => (
                    <div key={user.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${user.avatar}`}>
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{user.username}</p>
                        <p className="text-sm text-gray-500">
                          {user.isPrivate ? 'Private Account' : 'Public Account'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleUnfollow(user)}
                        className="px-3 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition text-sm"
                      >
                        Unfollow
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">You're not following anyone yet</p>
                </div>
              )}
            </div>
          )}

          {/* Followers Tab */}
          {activeTab === 'followers' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Followers ({followers.length})</h3>
              {followers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {followers.map(user => (
                    <div key={user.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${user.avatar}`}>
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{user.username}</p>
                        <p className="text-sm text-gray-500">
                          {user.isPrivate ? 'Private Account' : 'Public Account'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <UserCheck size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No followers yet</p>
                </div>
              )}
            </div>
          )}

          {/* Follow Requests Tab */}
          {activeTab === 'requests' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Follow Requests ({followRequests.length})</h3>
              {followRequests.length > 0 ? (
                <div className="space-y-3">
                  {followRequests.map(request => (
                    <div key={request.id} className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                          {request.fromUsername.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{request.fromUsername}</p>
                          <p className="text-sm text-gray-500">Wants to follow you</p>
                          <p className="text-xs text-gray-400">{new Date(request.timestamp).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAcceptRequest(request.id)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.id)}
                          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition text-sm"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <UserPlus size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">No follow requests</p>
                </div>
              )}
            </div>
          )}


          {/* Discover Tab */}
          {activeTab === 'discover' && (
    <div className="space-y-6">
              {/* Search Users */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Search Users</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
                    placeholder="Search by username or friend code..."
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchUserQuery}
            onChange={(e) => setSearchUserQuery(e.target.value)}
          />
                </div>
                
                {isSearching && (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto"></div>
                  </div>
                )}
                
                {searchUserQuery && !isSearching && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
                    </h4>
                    <div className="space-y-3">
                      {searchResults.map(user => (
                        <UserCard 
                          key={user.id} 
                          user={user}
                          currentUser={currentUser}
                          onViewProfile={handleViewProfile}
                          onFollow={handleFollow}
                          onUnfollow={handleUnfollow}
                          isFollowing={isFollowing(user.id)}
                          followRequestSent={hasFollowRequestSent(user.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Suggested Users */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Suggested Users</h3>
                <div className="space-y-3">
                  {MOCK_USERS.slice(0, 3).map(user => (
                    <UserCard 
                      key={user.id} 
                      user={user}
                      currentUser={currentUser}
                      onViewProfile={handleViewProfile}
                      onFollow={handleFollow}
                      onUnfollow={handleUnfollow}
                      isFollowing={isFollowing(user.id)}
                      followRequestSent={hasFollowRequestSent(user.id)}
                    />
                  ))}
                </div>
              </div>

      </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Social;