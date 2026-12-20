import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      xs: "380px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        scene: {
          950: "#060609",
          900: "#0d0d12",
          800: "#15151d",
          700: "#1f1418",
          600: "#2c1418",
          500: "#3d161b",
        },
        accent: {
          DEFAULT: "#ef4444",
          light: "#f87171",
          dark: "#dc2626",
          glow: "#fb7185",
        },
        mythic: "#ef4444",
        legendary: "#f59e0b",
        rare: "#a855f7",
        uncommon: "#22d3ee",
        common: "#9ca3af",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
        editorial: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      keyframes: {
        glow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(239, 68, 68, 0.45)" },
          "50%": { boxShadow: "0 0 38px rgba(239, 68, 68, 0.75)" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "liquid-drift-a": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(6vw, 4vh, 0) scale(1.08)" },
          "66%": { transform: "translate3d(-4vw, 7vh, 0) scale(0.95)" },
        },
        "liquid-drift-b": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(-7vw, -5vh, 0) scale(1.12)" },
        },
      },
      animation: {
        glow: "glow 3s ease-in-out infinite",
        "fade-in-up": "fade-in-up 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
        "scale-in": "scale-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        pulse: "pulse 2s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
        "liquid-drift-a": "liquid-drift-a 22s ease-in-out infinite",
        "liquid-drift-b": "liquid-drift-b 28s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
