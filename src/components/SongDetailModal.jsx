import React, { useState, useEffect } from 'react';
import { X, Play, Pause, Volume2, Heart, Star, Calendar, User } from 'lucide-react';
import StarRating from './StarRating';

const SongDetailModal = ({ song, isOpen, onClose, currentUser, onReview, onFavorite, userReview, isFavorited }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    if (song?.preview && isOpen) {
      const newAudio = new Audio(song.preview);
      newAudio.addEventListener('loadedmetadata', () => {
        setDuration(newAudio.duration);
      });
      newAudio.addEventListener('timeupdate', () => {
        setCurrentTime(newAudio.currentTime);
      });
      newAudio.addEventListener('ended', () => {
        setIsPlaying(false);
      });
      setAudio(newAudio);
    } else {
      // Stop any playing audio when modal closes or song changes
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        setIsPlaying(false);
      }
    }

    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.removeEventListener('loadedmetadata', () => {});
        audio.removeEventListener('timeupdate', () => {});
        audio.removeEventListener('ended', () => {});
      }
    };
  }, [song, isOpen]);

  // Stop audio when modal closes
  useEffect(() => {
    if (!isOpen && audio) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
    }
  }, [isOpen, audio]);

  useEffect(() => {
    if (audio) {
      audio.volume = volume;
    }
  }, [audio, volume]);

  const togglePlayPause = () => {
    if (!audio) return;
    
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  const handleTimeChange = (e) => {
    if (!audio) return;
    const newTime = parseFloat(e.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleReview = () => {
    if (onReview) {
      onReview(song);
    }
  };

  const handleFavorite = () => {
    if (onFavorite) {
      onFavorite(song);
    }
  };

  if (!isOpen || !song) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">Song Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Song Info */}
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0">
              <img
                src={song.cover}
                alt={song.title}
                className="w-32 h-32 rounded-xl object-cover shadow-lg"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div 
                className="w-32 h-32 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg"
                style={{ display: 'none' }}
              >
                {song.title.charAt(0)}
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{song.title}</h3>
              <p className="text-lg text-gray-600 mb-1">{song.artist}</p>
              {song.album && (
                <p className="text-sm text-gray-500 mb-4">{song.album}</p>
              )}
              
              {/* User Review Display */}
              {userReview && (
                <div className="bg-indigo-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="text-yellow-500" size={16} />
                    <span className="font-medium text-gray-800">Your Review</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <StarRating rating={userReview.rating} size={20} interactive={false} />
                    <span className="text-indigo-600 font-medium">{userReview.rating}/10</span>
                  </div>
                  {userReview.review && (
                    <p className="text-sm text-gray-700 italic">"{userReview.review}"</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Reviewed on {new Date(userReview.date).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Audio Player */}
          {song.preview && (
            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={togglePlayPause}
                  className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 transition"
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-gray-600">{formatTime(currentTime)}</span>
                    <input
                      type="range"
                      min="0"
                      max={duration || 0}
                      value={currentTime}
                      onChange={handleTimeChange}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-sm text-gray-600">{formatTime(duration)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Volume2 size={16} className="text-gray-500" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="w-20 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-gray-500 text-center">
                Preview - {formatTime(duration)} • 30 second sample
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            {currentUser ? (
              <>
                {userReview ? (
                  <button
                    disabled
                    className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed"
                  >
                    <Star size={18} />
                    Already Reviewed
                  </button>
                ) : (
                  <button
                    onClick={handleReview}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                  >
                    <Star size={18} />
                    Review Song
                  </button>
                )}
                
                <button
                  onClick={handleFavorite}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg transition ${
                    isFavorited
                      ? 'bg-red-100 text-red-600 hover:bg-red-200'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Heart size={18} className={isFavorited ? 'fill-current' : ''} />
                  {isFavorited ? 'Favorited' : 'Add to Favorites'}
                </button>
              </>
            ) : (
              <button
                onClick={() => alert('Please log in to review or favorite songs!')}
                className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-600 rounded-lg"
              >
                <User size={18} />
                Log in to Review
              </button>
            )}
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar size={16} />
              <span>Added to MusicLog</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Volume2 size={16} />
              <span>Preview Available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SongDetailModal;
