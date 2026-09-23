import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        chai: {
          950: "#120A06",
          900: "#1E100A",
          850: "#2A1810",
          800: "#3D2314",
          700: "#5A341E",
          600: "#7A472A",
          500: "#9A5C37",
          400: "#C68B59",
          300: "#DEAF83",
          200: "#EDCDB0",
          100: "#F7E6D7",
          50: "#FCF6F0",
        },
        tapri: {
          bg: "#140C08",
          card: "rgba(30, 16, 10, 0.75)",
          border: "rgba(198, 139, 89, 0.25)",
          gold: "#F59E0B",
          bulb: "#FFB03A",
          smoke: "rgba(247, 230, 215, 0.15)",
        },
      },
      fontFamily: {
        devanagari: ["var(--font-devanagari)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        bulb: "0 0 50px 15px rgba(255, 176, 58, 0.45)",
        "bulb-dim": "0 0 25px 8px rgba(255, 176, 58, 0.2)",
        tapri: "0 8px 32px 0 rgba(0, 0, 0, 0.6)",
      },
      keyframes: {
        steam: {
          "0%": { transform: "translateY(0) scaleX(1) scaleY(1)", opacity: "0" },
          "20%": { opacity: "0.6" },
          "50%": { transform: "translateY(-25px) scaleX(1.3) scaleY(1.2)", opacity: "0.4" },
          "100%": { transform: "translateY(-50px) scaleX(1.8) scaleY(1.4)", opacity: "0" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "41%": { opacity: "1" },
          "42%": { opacity: "0.8" },
          "43%": { opacity: "1" },
          "70%": { opacity: "1" },
          "71%": { opacity: "0.6" },
          "72%": { opacity: "1" },
        },
        radioGlow: {
          "0%, 100%": { filter: "drop-shadow(0 0 8px rgba(245, 158, 11, 0.5))" },
          "50%": { filter: "drop-shadow(0 0 16px rgba(245, 158, 11, 0.8))" },
        },
      },
      animation: {
        steam: "steam 3s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "steam-delayed": "steam 3.5s cubic-bezier(0.4, 0, 0.2, 1) 1.2s infinite",
        flicker: "flicker 6s infinite",
        "radio-glow": "radioGlow 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
