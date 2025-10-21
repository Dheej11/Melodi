import React, { useState } from 'react';
import { UserPlus, Check, X, Lock, Globe, Eye } from 'lucide-react';

const UserCard = ({ user, currentUser, onViewProfile, onFollow, onUnfollow, isFollowing, followRequestSent }) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleFollow = () => {
    if (onFollow) onFollow(user);
  };

  const handleUnfollow = () => {
    if (onUnfollow) onUnfollow(user);
  };

  const handleViewProfile = () => {
    if (onViewProfile) onViewProfile(user);
  };

  return (
    <div 
      className="bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-all cursor-pointer group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleViewProfile}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 ${user.avatar || 'bg-indigo-500'} rounded-full flex items-center justify-center text-white font-bold relative`}>
            {user.username[0].toUpperCase()}
            {user.isPrivate && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gray-600 rounded-full flex items-center justify-center">
                <Lock size={10} className="text-white" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-gray-800">{user.username}</p>
              {user.isPrivate ? (
                <Lock size={14} className="text-gray-500" />
              ) : (
                <Globe size={14} className="text-green-500" />
              )}
            </div>
            <p className="text-sm text-gray-500 font-mono">{user.friendCode}</p>
            {user.bio && (
              <p className="text-xs text-gray-600 mt-1 line-clamp-1">{user.bio}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleViewProfile();
            }}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
            title="View Profile"
          >
            <Eye size={16} />
          </button>
          
          {currentUser && currentUser.id !== user.id && (
            <>
              {isFollowing ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUnfollow();
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
                >
                  <Check size={14} />
                  Following
                </button>
              ) : followRequestSent ? (
                <button
                  disabled
                  className="flex items-center gap-1 px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg cursor-not-allowed text-sm"
                >
                  <UserPlus size={14} />
                  Request Sent
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFollow();
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm"
                >
                  <UserPlus size={14} />
                  {user.isPrivate ? 'Request' : 'Follow'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Hover effect */}
      {isHovered && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Click to view profile</span>
            <span>{user.isPrivate ? 'Private Account' : 'Public Account'}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserCard;