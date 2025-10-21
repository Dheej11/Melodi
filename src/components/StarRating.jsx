import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, onRate, size = 20, interactive = false }) => {
  const [hoverRating, setHoverRating] = useState(0);
  const maxStars = 10;

  return (
    <div className="flex gap-1">
      {Array.from({ length: maxStars }).map((_, idx) => {
        const i = idx + 1;
        const fillPercentage = interactive && hoverRating > 0
          ? (hoverRating >= i ? 100 : hoverRating >= i - 0.5 ? 50 : 0)
          : (rating >= i ? 100 : rating >= i - 0.5 ? 50 : 0);

        return (
          <div
            key={i}
            className={`relative ${interactive ? 'cursor-pointer' : ''}`}
            onMouseEnter={() => interactive && setHoverRating(i)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            onClick={() => interactive && onRate && onRate(i)}
          >
            <Star size={size} className="text-gray-300" />
            <div className="absolute top-0 left-0 overflow-hidden" style={{ width: `${fillPercentage}%` }}>
              <Star size={size} className="text-yellow-500 fill-yellow-500" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StarRating;