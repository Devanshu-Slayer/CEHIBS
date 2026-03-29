/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        emergency: {
          50:  "#fff0f0",
          100: "#ffe0e0",
          200: "#ffc5c5",
          300: "#ff9d9d",
          400: "#ff6464",
          500: "#e53935",
          600: "#cc1f1f",
          700: "#a81717",
          800: "#8a1717",
          900: "#721b1b",
        },
        accent: {
          400: "#42a5f5",
          500: "#1976d2",
          600: "#1565c0",
        },
        surface: {
          900: "#070b14",
          800: "#0d1220",
          700: "#111827",
          600: "#1a2236",
          500: "#243047",
          400: "#2e3d57",
          300: "#3d5068",
        },
      },
      fontFamily: {
        display: ["'DM Serif Display'", "Georgia", "serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "radial-emergency": "radial-gradient(ellipse at center, rgba(229,57,53,0.15) 0%, transparent 70%)",
        "grid-pattern": "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
      animation: {
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "slide-up": "slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
        "spin-slow": "spin 8s linear infinite",
        "ripple": "ripple 0.6s linear",
        "marquee": "marquee 20s linear infinite",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.95)", boxShadow: "0 0 0 0 rgba(229,57,53,0.7)" },
          "70%": { transform: "scale(1)", boxShadow: "0 0 0 20px rgba(229,57,53,0)" },
          "100%": { transform: "scale(0.95)", boxShadow: "0 0 0 0 rgba(229,57,53,0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        glow: {
          from: { textShadow: "0 0 10px rgba(229,57,53,0.5), 0 0 20px rgba(229,57,53,0.3)" },
          to:   { textShadow: "0 0 20px rgba(229,57,53,0.8), 0 0 40px rgba(229,57,53,0.5)" },
        },
        slideUp: {
          from: { opacity: 0, transform: "translateY(24px)" },
          to:   { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
        ripple: {
          "0%":   { transform: "scale(0)", opacity: 0.6 },
          "100%": { transform: "scale(4)", opacity: 0 },
        },
        marquee: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      boxShadow: {
        "emergency": "0 0 30px rgba(229,57,53,0.4), 0 0 60px rgba(229,57,53,0.2)",
        "emergency-lg": "0 0 60px rgba(229,57,53,0.5), 0 0 120px rgba(229,57,53,0.3)",
        "card": "0 4px 24px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.05) inset",
        "glass": "0 8px 32px rgba(0,0,0,0.3), 0 1px 0 rgba(255,255,255,0.08) inset",
        "glow-blue": "0 0 20px rgba(25,118,210,0.4)",
      },
      backdropBlur: {
        xs: "2px",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
