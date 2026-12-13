export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1C1917",
        charcoal: {
          DEFAULT: "#1C1917",
          soft: "#292524",
          muted: "#57534E",
        },
        stone: {
          50: "#FAF8F5",
          100: "#F4F1EC",
          200: "#E6E1D8",
          300: "#D4CEC3",
          500: "#78716C",
          700: "#44403C",
        },
        moss: {
          DEFAULT: "#1C1917",
          dark: "#0C0A09",
          tint: "#F4F1EC",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "6px",
        lg: "10px",
      },
    },
  },
  plugins: [],
};