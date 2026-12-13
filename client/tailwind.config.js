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
          50: "#FFFFFF",
          100: "#F5F5F4",
          200: "#E7E5E4",
          300: "#D6D3D1",
          500: "#78716C",
          700: "#44403C",
        },
        moss: {
          DEFAULT: "#1C1917",
          dark: "#0C0A09",
          tint: "#F5F5F4",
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