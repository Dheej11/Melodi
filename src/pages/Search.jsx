import React, { useState, useEffect } from "react";
import SongDetailModal from "../components/SongDetailModal";

export default function Search({
  searchQuery,
  isLoggedIn,
  setSelectedItem,
  setShowReviewModal,
  currentUser,
  refreshReviews,       // ✅ ADD this
  setRefreshReviews,    // ✅ ADD this (optional, in case you need to trigger manually)
}) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userReviews, setUserReviews] = useState([]);
  const [popularMusic, setPopularMusic] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingPopular, setLoadingPopular] = useState(false);
  const [recentlyReviewed, setRecentlyReviewed] = useState([]);
  const [searchCache, setSearchCache] = useState({});
  const [selectedSong, setSelectedSong] = useState(null);
  const [showSongModal, setShowSongModal] = useState(false);
  const [userFavorites, setUserFavorites] = useState([]);

  // ✅ Fetch user's reviews from localStorage
  useEffect(() => {
    if (!currentUser) return;
    const allReviews = JSON.parse(localStorage.getItem("musiclog_reviews") || "{}");
    const userReviewsData = allReviews[currentUser.id] || [];
    setUserReviews(userReviewsData);
    
    // Set recently reviewed (last 5 reviews)
    setRecentlyReviewed(userReviewsData.slice(0, 5));
    
    // Load user's favorites
    const allFavorites = JSON.parse(localStorage.getItem("musiclog_favorites") || "{}");
    setUserFavorites(allFavorites[currentUser.id] || []);
  }, [currentUser, refreshReviews]); // ✅ re-run when refresh flag changes

  // ✅ Inline fetch function with caching
  const fetchSongs = async (query) => {
    if (!query) return [];
    
    // Check cache first
    const cacheKey = query.toLowerCase().trim();
    if (searchCache[cacheKey]) {
      console.log('Using cached results for:', query);
      return searchCache[cacheKey];
    }
    
    try {
      const response = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(
          query
        )}&media=music&limit=25`
      );
      const data = await response.json();
      const songs = data.results.map((item) => ({
        id: item.trackId,
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName,
        cover: item.artworkUrl100,
        preview: item.previewUrl,
      }));
      
      // Cache the results
      setSearchCache(prev => ({
        ...prev,
        [cacheKey]: songs
      }));
      
      return songs;
    } catch (err) {
      console.error("Error fetching songs:", err);
      return [];
    }
  };

  // ✅ Fetch popular music
  const fetchPopularMusic = async () => {
    try {
      setLoadingPopular(true);
      // Fetch popular artists and songs
      const popularArtists = ['Taylor Swift', 'Drake', 'The Weeknd', 'Billie Eilish', 'Ed Sheeran', 'Ariana Grande', 'Post Malone', 'Dua Lipa'];
      const randomArtist = popularArtists[Math.floor(Math.random() * popularArtists.length)];
      
      const response = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(randomArtist)}&media=music&limit=15`
      );
      const data = await response.json();
      const songs = data.results.map((item) => ({
        id: item.trackId,
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName,
        cover: item.artworkUrl100,
        preview: item.previewUrl,
      }));
      setPopularMusic(songs);
    } catch (err) {
      console.error("Error fetching popular music:", err);
    } finally {
      setLoadingPopular(false);
    }
  };

  // ✅ Enhanced recommendation algorithm based on user's reviews
  const generateRecommendations = () => {
    if (!currentUser || userReviews.length === 0) {
      setRecommendations([]);
      return;
    }

    // Analyze user's music taste
    const userArtists = [...new Set(userReviews.map(review => review.itemArtist))];
    const userRatings = userReviews.map(review => ({ artist: review.itemArtist, rating: review.rating }));
    
    // Calculate average rating per artist
    const artistRatings = {};
    userRatings.forEach(({ artist, rating }) => {
      if (!artistRatings[artist]) {
        artistRatings[artist] = { total: 0, count: 0 };
      }
      artistRatings[artist].total += rating;
      artistRatings[artist].count += 1;
    });

    // Get top-rated artists (8+ rating)
    const topArtists = Object.entries(artistRatings)
      .filter(([_, data]) => (data.total / data.count) >= 8)
      .map(([artist, _]) => artist);

    // Enhanced artist similarity mapping
    const artistSimilarityMap = {
      // Pop Artists
      'Taylor Swift': ['Olivia Rodrigo', 'Sabrina Carpenter', 'Conan Gray', 'Phoebe Bridgers'],
      'Olivia Rodrigo': ['Taylor Swift', 'Sabrina Carpenter', 'Conan Gray', 'Phoebe Bridgers'],
      'Billie Eilish': ['Lorde', 'Clairo', 'Phoebe Bridgers', 'FKA twigs'],
      'Lorde': ['Billie Eilish', 'Clairo', 'Phoebe Bridgers', 'FKA twigs'],
      'Ariana Grande': ['Doja Cat', 'Dua Lipa', 'The Weeknd', 'Post Malone'],
      'Dua Lipa': ['Ariana Grande', 'Doja Cat', 'The Weeknd', 'Post Malone'],
      
      // Hip-Hop/Rap
      'Drake': ['Kendrick Lamar', 'J. Cole', 'Travis Scott', 'Future'],
      'Kendrick Lamar': ['Drake', 'J. Cole', 'Travis Scott', 'Kanye West'],
      'J. Cole': ['Drake', 'Kendrick Lamar', 'Travis Scott', 'Kanye West'],
      'Travis Scott': ['Drake', 'Kendrick Lamar', 'Future', 'Playboi Carti'],
      
      // R&B/Alternative
      'The Weeknd': ['Bruno Mars', 'The 1975', 'Frank Ocean', 'Tyler, The Creator'],
      'Bruno Mars': ['The Weeknd', 'Anderson .Paak', 'Frank Ocean', 'Tyler, The Creator'],
      'Frank Ocean': ['The Weeknd', 'Bruno Mars', 'Tyler, The Creator', 'SZA'],
      
      // Rock/Alternative
      'The 1975': ['The Weeknd', 'Arctic Monkeys', 'Tame Impala', 'Glass Animals'],
      'Arctic Monkeys': ['The 1975', 'Tame Impala', 'Glass Animals', 'Radiohead'],
      'Tame Impala': ['The 1975', 'Arctic Monkeys', 'Glass Animals', 'Radiohead'],
      
      // Indie/Alternative
      'Clairo': ['Billie Eilish', 'Lorde', 'Phoebe Bridgers', 'FKA twigs'],
      'Phoebe Bridgers': ['Taylor Swift', 'Olivia Rodrigo', 'Clairo', 'FKA twigs'],
      'FKA twigs': ['Billie Eilish', 'Lorde', 'Clairo', 'Phoebe Bridgers'],
      
      // Electronic/Experimental
      'Radiohead': ['Arctic Monkeys', 'Tame Impala', 'Glass Animals', 'Thom Yorke'],
      'Glass Animals': ['The 1975', 'Arctic Monkeys', 'Tame Impala', 'Radiohead'],
    };

    // Generate recommendations based on user's top artists
    const recommendationArtists = new Set();
    
    topArtists.forEach(artist => {
      const similarArtists = artistSimilarityMap[artist] || [];
      similarArtists.forEach(similar => recommendationArtists.add(similar));
    });

    // If no specific matches, use genre-based recommendations
    if (recommendationArtists.size === 0) {
      const fallbackArtists = [
        'Olivia Rodrigo', 'Kendrick Lamar', 'Bruno Mars', 'Lorde', 'The 1975',
        'Arctic Monkeys', 'Tame Impala', 'Glass Animals', 'Frank Ocean', 'SZA'
      ];
      fallbackArtists.forEach(artist => recommendationArtists.add(artist));
    }

    // Convert to array and shuffle for variety
    const artistArray = Array.from(recommendationArtists);
    const shuffledArtists = artistArray.sort(() => Math.random() - 0.5);
    
    // Fetch recommendations from multiple artists for variety
    const fetchRecommendations = async () => {
      try {
        const allSongs = [];
        const artistsToFetch = shuffledArtists.slice(0, 3); // Get from top 3 similar artists
        
        for (const artist of artistsToFetch) {
          try {
            const response = await fetch(
              `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&media=music&limit=5`
            );
            const data = await response.json();
            const songs = data.results.map((item) => ({
              id: item.trackId,
              title: item.trackName,
              artist: item.artistName,
              album: item.collectionName,
              cover: item.artworkUrl100,
              preview: item.previewUrl,
            }));
            allSongs.push(...songs);
          } catch (err) {
            console.error(`Error fetching songs for ${artist}:`, err);
          }
        }
        
        // Shuffle and limit to 10 recommendations
        const shuffledSongs = allSongs.sort(() => Math.random() - 0.5);
        setRecommendations(shuffledSongs.slice(0, 10));
      } catch (err) {
        console.error("Error fetching recommendations:", err);
      }
    };

    fetchRecommendations();
  };

  // ✅ Load songs when search changes
  useEffect(() => {
    const loadSongs = async () => {
      if (!searchQuery.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      const songs = await fetchSongs(searchQuery);
      setResults(songs);
      setLoading(false);
    };
    loadSongs();
  }, [searchQuery]);

  // ✅ Load popular music and recommendations when no search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      fetchPopularMusic();
      generateRecommendations();
    }
  }, [searchQuery, currentUser, userReviews]);

  // ✅ Helper to check if song is already reviewed
  const getReviewForSong = (songId) => {
    return userReviews.find((r) => r.itemId === songId);
  };

  // ✅ Helper functions for song modal
  const handleSongClick = (song) => {
    setSelectedSong(song);
    setShowSongModal(true);
  };

  const handleSongReview = (song) => {
    setSelectedItem(song);
    setShowReviewModal(true);
    setShowSongModal(false);
  };

  const handleSongFavorite = (song) => {
    if (!currentUser) return;
    
    const allFavorites = JSON.parse(localStorage.getItem("musiclog_favorites") || "{}");
    const userFavs = allFavorites[currentUser.id] || [];
    
    const isAlreadyFav = userFavs.some(fav => fav.id === song.id);
    
    if (isAlreadyFav) {
      // Remove from favorites
      const updatedFavs = userFavs.filter(fav => fav.id !== song.id);
      allFavorites[currentUser.id] = updatedFavs;
      setUserFavorites(updatedFavs);
    } else {
      // Add to favorites
      const newFavorite = {
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        cover: song.cover,
        preview: song.preview
      };
      const updatedFavs = [...userFavs, newFavorite];
      allFavorites[currentUser.id] = updatedFavs;
      setUserFavorites(updatedFavs);
    }
    
    localStorage.setItem("musiclog_favorites", JSON.stringify(allFavorites));
  };

  const isSongFavorited = (songId) => {
    return userFavorites.some(fav => fav.id === songId);
  };

  // ✅ Helper to render song item
  const renderSongItem = (song) => {
    const review = getReviewForSong(song.id);
    
    return (
      <li
        key={song.id}
        className="flex items-center gap-6 px-6 py-5 hover:bg-gray-50 transition cursor-pointer"
        onClick={() => handleSongClick(song)}
      >
        {/* Album cover */}
        <img
          src={song.cover}
          alt={song.title}
          className="w-20 h-20 rounded-md object-cover flex-shrink-0"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
        <div 
          className="w-20 h-20 rounded-md bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
          style={{ display: 'none' }}
        >
          {song.title.charAt(0)}
        </div>

        {/* Song Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-800 truncate">
            {song.title}
          </h3>
          <p className="text-sm text-gray-600 truncate">
            {song.artist}{" "}
            <span className="text-gray-400">· {song.album}</span>
          </p>

          {/* If song already reviewed, show rating */}
          {review ? (
            <p className="mt-2 text-indigo-600 font-medium">
              ⭐ You rated this {review.rating}/10
            </p>
          ) : (
            <p className="mt-2 text-gray-400 text-sm italic">
              Not reviewed yet
            </p>
          )}
        </div>

        {/* Action button */}
        {currentUser ? (
          review ? (
            <button
              disabled
              className="px-5 py-2 rounded-lg bg-gray-100 text-gray-500 font-medium cursor-default"
            >
              Reviewed
            </button>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedItem(song);
                setShowReviewModal(true);
              }}
              className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
            >
              Review
            </button>
          )
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              alert("Please log in to leave a review!");
            }}
            className="px-5 py-2 rounded-lg bg-gray-200 text-gray-600 font-medium"
          >
            Log in to Review
          </button>
        )}
      </li>
    );
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Search Results */}
      {searchQuery && (
        <>
          {loading && (
            <p className="text-gray-500 text-center mt-10">Loading songs...</p>
          )}
          {!loading && results.length === 0 && (
            <p className="text-gray-500 text-center mt-10">
              No songs found for "{searchQuery}".
            </p>
          )}
          {!loading && results.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Search Results for "{searchQuery}"
              </h2>
              <ul className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm">
                {results.map(renderSongItem)}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Browse Content - Popular Music & Recommendations */}
      {!searchQuery && (
        <div className="space-y-8">
          {/* Recently Reviewed Section */}
          {currentUser && recentlyReviewed.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">⭐ Recently Reviewed</h2>
              <ul className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm">
                {recentlyReviewed.map((review) => {
                  // Create a song object from the review for the modal
                  const songFromReview = {
                    id: review.itemId,
                    title: review.itemTitle,
                    artist: review.itemArtist,
                    album: review.itemAlbum || 'Unknown Album',
                    cover: review.itemCover || null,
                    preview: review.itemPreview || null
                  };

                  return (
                    <li
                      key={review.id}
                      className="flex items-center gap-6 px-6 py-5 hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => handleSongClick(songFromReview)}
                    >
                      {/* Album cover with fallback */}
                      {songFromReview.cover ? (
                        <img
                          src={songFromReview.cover}
                          alt={review.itemTitle}
                          className="w-20 h-20 rounded-md object-cover flex-shrink-0"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className="w-20 h-20 rounded-md bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                        style={{ display: songFromReview.cover ? 'none' : 'flex' }}
                      >
                        {review.itemTitle.charAt(0)}
                      </div>

                      {/* Review Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-800 truncate">
                          {review.itemTitle}
                        </h3>
                        <p className="text-sm text-gray-600 truncate">
                          {review.itemArtist}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-indigo-600 font-medium">
                            ⭐ {review.rating}/10
                          </span>
                          <span className="text-gray-400 text-sm">
                            {new Date(review.date).toLocaleDateString()}
                          </span>
                        </div>
                        {review.review && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                            "{review.review}"
                          </p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchQuery(review.itemTitle);
                          }}
                          className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition text-sm"
                        >
                          Search
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSongClick(songFromReview);
                          }}
                          className="px-4 py-2 rounded-lg bg-indigo-100 text-indigo-700 font-medium hover:bg-indigo-200 transition text-sm"
                        >
                          Details
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Popular Music Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">🔥 Popular This Week</h2>
              <button
                onClick={fetchPopularMusic}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition"
              >
                Refresh
              </button>
            </div>
            
            {loadingPopular ? (
              <p className="text-gray-500 text-center py-10">Loading popular music...</p>
            ) : (
              <ul className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm">
                {popularMusic.map(renderSongItem)}
              </ul>
            )}
          </div>

          {/* Recommendations Section */}
          {currentUser && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">🎵 Recommended for You</h2>
                <button
                  onClick={generateRecommendations}
                  className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition"
                >
                  Refresh
                </button>
              </div>
              
              {recommendations.length > 0 ? (
                <ul className="divide-y divide-gray-200 bg-white rounded-xl shadow-sm">
                  {recommendations.map(renderSongItem)}
                </ul>
              ) : userReviews.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                  <p className="text-gray-500 mb-4">
                    Start reviewing some songs to get personalized recommendations!
                  </p>
                  <p className="text-sm text-gray-400">
                    The more you review, the better our recommendations become.
                  </p>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-10">Loading recommendations...</p>
              )}
            </div>
          )}

          {/* Welcome Message for Non-logged in Users */}
          {!currentUser && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-8 text-center">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Welcome to MusicLog! 🎵
              </h3>
              <p className="text-gray-600 mb-4">
                Discover new music, rate your favorites, and build your personal music collection.
              </p>
              <p className="text-sm text-gray-500">
                Sign up to get personalized recommendations based on your music taste!
              </p>
            </div>
          )}
        </div>
      )}

      {/* Song Detail Modal */}
      {selectedSong && (
        <SongDetailModal
          song={selectedSong}
          isOpen={showSongModal}
          onClose={() => {
            setShowSongModal(false);
            setSelectedSong(null);
          }}
          currentUser={currentUser}
          onReview={handleSongReview}
          onFavorite={handleSongFavorite}
          userReview={getReviewForSong(selectedSong.id)}
          isFavorited={isSongFavorited(selectedSong.id)}
        />
      )}
    </div>
  );
}
