import React from 'react';
import { Music } from 'lucide-react';

const SongCard = ({ song, isLoggedIn, onLog }) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border hover:shadow-md transition">
      <div className="flex gap-4">
        <div className="w-16 h-16 rounded-md bg-gray-100 flex items-center justify-center">
          <Music className="text-gray-400" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{song.title}</h3>
          <p className="text-gray-600">{song.artist}</p>
          <p className="text-sm text-gray-500">{song.album} • {song.year}</p>
          <div className="flex gap-2 mt-2">
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">{song.genre}</span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">{song.duration}</span>
          </div>
        </div>
        {isLoggedIn && (
          <button onClick={() => onLog(song)} className="bg-indigo-600 text-white px-4 py-2 h-fit rounded-lg hover:bg-indigo-700 transition text-sm">Log & Review</button>
        )}
      </div>
    </div>
  );
};

export default SongCard;