export async function fetchSongs(query) {
  if (!query) return [];
  const response = await fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=25`
  );
  const data = await response.json();
  return data.results.map((item) => ({
    id: item.trackId,
    title: item.trackName,
    artist: item.artistName,
    album: item.collectionName,
    cover: item.artworkUrl100,
    preview: item.previewUrl,
  }));
}
