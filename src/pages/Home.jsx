export default function Home({ isLoggedIn, activityFeed }) {
  return (
    <div className="min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center text-center px-6">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-12 px-10 rounded-3xl shadow-2xl w-full max-w-3xl">
        <h1 className="text-5xl font-extrabold mb-4 drop-shadow-lg">
          Welcome to <span className="text-white/90">MusicLog</span> 🎧
        </h1>
        <p className="text-lg text-indigo-100 mb-6">
          Track, rate, and share your musical journey with friends.
        </p>
        <button className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-xl shadow hover:bg-gray-100 transition-all">
          Get Started
        </button>
      </div>

      {!isLoggedIn && (
        <p className="mt-10 text-gray-600 text-lg">
          Sign up to see what your friends are listening to!
        </p>
      )}

      {isLoggedIn && (
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
          {activityFeed.map((a) => (
            <div
              key={a.id}
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all border border-gray-100 text-left"
            >
              <p className="text-gray-800 font-semibold mb-1">{a.item}</p>
              {a.rating && (
                <p className="text-yellow-500 font-medium">⭐ {a.rating}</p>
              )}
              <p className="text-sm text-gray-500 mt-2">
                @{a.user} {a.action} · {a.time}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
