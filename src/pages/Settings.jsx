import React, { useState, useEffect } from 'react';
import { 
  User, 
  Palette, 
  Lock, 
  Globe, 
  Bell, 
  Shield, 
  Camera, 
  Save,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Volume2,
  VolumeX
} from 'lucide-react';

const Settings = ({ currentUser, setCurrentUser }) => {
  const [settings, setSettings] = useState({
    theme: 'light',
    isPrivate: false,
    notifications: {
      email: true,
      push: true,
      friendRequests: true,
      newReviews: true,
      recommendations: false
    },
    privacy: {
      showActivity: true,
      showFavorites: true,
      allowFriendRequests: true,
      showLastSeen: true
    },
    audio: {
      previewVolume: 0.7,
      autoPlay: false,
      soundEffects: true
    }
  });

  const [profileImage, setProfileImage] = useState(currentUser?.avatar || 'bg-indigo-500');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Load settings from localStorage
  useEffect(() => {
    if (currentUser) {
      const savedSettings = JSON.parse(localStorage.getItem(`musiclog_settings_${currentUser.id}`) || '{}');
      setSettings(prev => ({ ...prev, ...savedSettings }));
      
      const savedProfileImage = localStorage.getItem(`musiclog_profile_image_${currentUser.id}`);
      if (savedProfileImage) {
        setProfileImage(savedProfileImage);
      }
    }
  }, [currentUser]);

  // Save settings to localStorage
  const saveSettings = () => {
    if (!currentUser) return;
    
    localStorage.setItem(`musiclog_settings_${currentUser.id}`, JSON.stringify(settings));
    localStorage.setItem(`musiclog_profile_image_${currentUser.id}`, profileImage);
    
    // Update current user with new settings
    const updatedUser = {
      ...currentUser,
      avatar: profileImage,
      isPrivate: settings.isPrivate
    };
    
    setCurrentUser(updatedUser);
    localStorage.setItem("musiclog_user", JSON.stringify(updatedUser));
    
    // Update user in all users array
    const allUsers = JSON.parse(localStorage.getItem("musiclog_users") || "[]");
    const updatedUsers = allUsers.map((u) =>
      u.id === updatedUser.id ? updatedUser : u
    );
    localStorage.setItem("musiclog_users", JSON.stringify(updatedUsers));
    
    alert('Settings saved successfully!');
  };

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const handleThemeChange = (theme) => {
    setSettings(prev => ({ ...prev, theme }));
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleProfileImageChange = (color) => {
    setProfileImage(color);
  };

  const profileImageOptions = [
    'bg-indigo-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
    'bg-red-500', 'bg-purple-500', 'bg-pink-500', 'bg-gray-500',
    'bg-indigo-600', 'bg-blue-600', 'bg-green-600', 'bg-yellow-600',
    'bg-red-600', 'bg-purple-600', 'bg-pink-600', 'bg-gray-600'
  ];

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'appearance', label: 'Appearance', icon: Palette },
    { key: 'privacy', label: 'Privacy', icon: Lock },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'audio', label: 'Audio', icon: Volume2 }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
        <p className="text-gray-600">Customize your MusicLog experience</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition whitespace-nowrap ${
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
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Profile Settings</h3>
              
              {/* Profile Image */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">Profile Image</label>
                <div className="flex items-center gap-6">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold ${profileImage}`}>
                    {currentUser?.username?.charAt(0).toUpperCase()}
                  </div>
                  <button
                    onClick={() => setShowImagePicker(!showImagePicker)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                  >
                    <Camera size={16} />
                    Change Avatar
                  </button>
                </div>
                
                {showImagePicker && (
                  <div className="grid grid-cols-8 gap-3 p-4 bg-gray-50 rounded-lg">
                    {profileImageOptions.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleProfileImageChange(color)}
                        className={`w-12 h-12 rounded-full ${color} border-2 ${
                          profileImage === color ? 'border-indigo-600' : 'border-transparent'
                        } hover:border-indigo-400 transition`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                <input
                  type="text"
                  value={currentUser?.username || ''}
                  disabled
                  className="w-full px-4 py-2 border rounded-lg bg-gray-50 text-gray-500"
                />
                <p className="text-xs text-gray-500 mt-1">Username cannot be changed</p>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  value={currentUser?.bio || ''}
                  onChange={(e) => {
                    const updatedUser = { ...currentUser, bio: e.target.value };
                    setCurrentUser(updatedUser);
                  }}
                  placeholder="Tell people about your music taste..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 h-24"
                />
              </div>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Appearance</h3>
              
              {/* Theme Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">Theme</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleThemeChange('light')}
                    className={`p-4 border-2 rounded-lg transition ${
                      settings.theme === 'light'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Sun size={24} className="text-yellow-500" />
                      <div>
                        <div className="font-medium text-gray-800">Light</div>
                        <div className="text-sm text-gray-500">Clean and bright</div>
                      </div>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => handleThemeChange('dark')}
                    className={`p-4 border-2 rounded-lg transition ${
                      settings.theme === 'dark'
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Moon size={24} className="text-indigo-500" />
                      <div>
                        <div className="font-medium text-gray-800">Dark</div>
                        <div className="text-sm text-gray-500">Easy on the eyes</div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Privacy Tab */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Privacy Settings</h3>
              
              {/* Profile Privacy */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {settings.isPrivate ? <Lock size={20} className="text-gray-500" /> : <Globe size={20} className="text-green-500" />}
                    <div>
                      <div className="font-medium text-gray-800">Profile Privacy</div>
                      <div className="text-sm text-gray-500">
                        {settings.isPrivate ? 'Private - Users must request to follow you' : 'Public - Anyone can follow you'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSettings(prev => ({ ...prev, isPrivate: !prev.isPrivate }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.isPrivate ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        settings.isPrivate ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Eye size={20} className="text-gray-500" />
                    <div>
                      <div className="font-medium text-gray-800">Show Activity</div>
                      <div className="text-sm text-gray-500">Display your recent reviews and favorites</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('privacy', 'showActivity', !settings.privacy.showActivity)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.privacy.showActivity ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        settings.privacy.showActivity ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Heart size={20} className="text-gray-500" />
                    <div>
                      <div className="font-medium text-gray-800">Show Favorites</div>
                      <div className="text-sm text-gray-500">Display your favorite songs and albums</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('privacy', 'showFavorites', !settings.privacy.showFavorites)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.privacy.showFavorites ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        settings.privacy.showFavorites ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Notification Settings</h3>
              
              <div className="space-y-4">
                {Object.entries(settings.notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium text-gray-800 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {key === 'email' && 'Receive email notifications'}
                        {key === 'push' && 'Receive push notifications'}
                        {key === 'friendRequests' && 'Get notified of new friend requests'}
                        {key === 'newReviews' && 'Get notified when friends post reviews'}
                        {key === 'recommendations' && 'Get notified of new music recommendations'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSettingChange('notifications', key, !value)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                        value ? 'bg-indigo-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audio Tab */}
          {activeTab === 'audio' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Audio Settings</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preview Volume: {Math.round(settings.audio.previewVolume * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.audio.previewVolume}
                    onChange={(e) => handleSettingChange('audio', 'previewVolume', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Volume2 size={20} className="text-gray-500" />
                    <div>
                      <div className="font-medium text-gray-800">Auto-play Previews</div>
                      <div className="text-sm text-gray-500">Automatically play song previews when browsing</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('audio', 'autoPlay', !settings.audio.autoPlay)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.audio.autoPlay ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        settings.audio.autoPlay ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <VolumeX size={20} className="text-gray-500" />
                    <div>
                      <div className="font-medium text-gray-800">Sound Effects</div>
                      <div className="text-sm text-gray-500">Play sounds for button clicks and interactions</div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('audio', 'soundEffects', !settings.audio.soundEffects)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      settings.audio.soundEffects ? 'bg-indigo-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        settings.audio.soundEffects ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={saveSettings}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
