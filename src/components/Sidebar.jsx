import { Home, Search, Users, Settings } from "lucide-react";

export default function Sidebar({ currentView, setCurrentView, setSearchQuery }) {
  const items = [
    { name: "Browse", icon: Search, key: "search" },
    { name: "Social", icon: Users, key: "social" },
    { name: "Settings", icon: Settings, key: "settings" },
  ];

  const handleBrowseClick = () => {
    setCurrentView("search");
    if (setSearchQuery) {
      setSearchQuery(""); // Clear search when clicking browse
    }
  };

  return (
    <aside className="bg-white/70 backdrop-blur-md border-r border-gray-200 shadow-sm w-64 p-4 rounded-tr-3xl rounded-br-3xl">
      <nav className="space-y-2">
        {items.map(({ name, icon: Icon, key }) => (
          <button
            key={key}
            onClick={() => {
              if (key === "search") {
                handleBrowseClick();
              } else {
                setCurrentView(key);
              }
            }}
            className={`flex items-center w-full gap-3 px-4 py-3 rounded-xl text-left transition-all ${
              currentView === key
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Icon size={20} />
            <span className="font-medium">{name}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}