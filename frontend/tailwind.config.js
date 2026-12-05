export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class", // 🌙 enable class-based dark mode
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0A0A0A",
          soft: "#1A1A1A",
        },
        bone: {
          DEFAULT: "#F2EFE9",
          soft: "#E8E2D5",
        },
        accent: "#E5B842",
        ember: "#B31217",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Playfair Display"', "serif"],
        body: ["Inter", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.19, 1, 0.22, 1)",
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        "marquee-reverse": "marquee-reverse 30s linear infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
};