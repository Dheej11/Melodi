export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#6366F1", // Indigo-500
          light: "#A5B4FC",
          dark: "#4F46E5",
        },
      },
      boxShadow: {
        glow: "0 0 20px rgba(99,102,241,0.3)",
      },
    },
  },
  plugins: [],
};
