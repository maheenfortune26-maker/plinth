export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1F2328",
        stone: { 50: "#FAF9F7", 100: "#F5F4F2", 200: "#E7E5E1", 300: "#D4D1CB", 500: "#8A867E", 700: "#4B4842" },
        moss: { DEFAULT: "#2F5D4E", dark: "#244A3E", tint: "#E8F0EC" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: { DEFAULT: "6px", lg: "10px" },
    },
  },
  plugins: [],
};
