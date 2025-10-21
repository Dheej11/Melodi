import React, { useState } from 'react';
import { X, Heart } from 'lucide-react';
import StarRating from './StarRating';

const ReviewModal = ({ selectedItem, setSelectedItem, setShowReviewModal, userReviews, setUserReviews, userFavorites, setUserFavorites, currentUser, setRefreshReviews}) => {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const handleSubmit = (e) => {
        e.preventDefault();

        if (!currentUser) {
            alert("You must be logged in to save a review.");
            return;
        }

        const newReview = {
            id: Date.now(),
            itemId: selectedItem.id,
            itemTitle: selectedItem.title,
            itemArtist: selectedItem.artist,
            itemAlbum: selectedItem.album,
            itemCover: selectedItem.cover,
            itemPreview: selectedItem.preview,
            rating,
            review: reviewText,
            isFavorite,
            date: new Date().toISOString(),
            type: selectedItem.album ? "song" : "album",
        };

        // ✅ Load all existing reviews
        const allReviews = JSON.parse(localStorage.getItem("musiclog_reviews") || "{}");

        // ✅ Get the reviews for this user
        const userReviewsForUser = allReviews[currentUser.id] || [];

        // ✅ Add new review to this user's list
        const updatedUserReviews = [newReview, ...userReviewsForUser];
        allReviews[currentUser.id] = updatedUserReviews;

        // ✅ Save back to localStorage
        localStorage.setItem("musiclog_reviews", JSON.stringify(allReviews));
        setUserReviews(updatedUserReviews);

        // ✅ Handle favorites per user
        const allFavorites = JSON.parse(localStorage.getItem("musiclog_favorites") || "{}");
        const userFavs = allFavorites[currentUser.id] || [];

        if (isFavorite) {
            const alreadyFav = userFavs.some((f) => f.id === selectedItem.id);
            const updatedFavs = alreadyFav ? userFavs : [...userFavs, selectedItem];           
             allFavorites[currentUser.id] = updatedFavs;
            localStorage.setItem("musiclog_favorites", JSON.stringify(allFavorites));
            setUserFavorites(updatedFavs);
        }

        // ✅ Close modal
        setShowReviewModal(false);
        setSelectedItem(null);
        setRefreshReviews((prev) => !prev);
    };


  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Review {selectedItem?.title}</h2>
          <button onClick={() => setShowReviewModal(false)} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>
        <div className="mb-6">
          <p className="text-gray-600">{selectedItem?.artist}</p>
          {selectedItem?.album && <p className="text-sm text-gray-500">{selectedItem.album}</p>}
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Rating</label>
            <StarRating rating={rating} onRate={setRating} size={32} interactive={true} />
            <p className="text-sm text-gray-500 mt-2">{rating > 0 ? `${rating}/10` : 'Click to rate'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Review (optional)</label>
            <textarea className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-32" placeholder="Share your thoughts..." value={reviewText} onChange={(e) => setReviewText(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isFavorite} onChange={(e) => setIsFavorite(e.target.checked)} className="w-4 h-4" />
            <Heart size={20} className={isFavorite ? 'fill-red-500 text-red-500' : ''} />
            <span className="text-sm">Add to favorites</span>
          </label>
          <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium">Save Review</button>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;