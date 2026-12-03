/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#171514",
        ink: "#171514",
        surface: "#1E1B19",
        surface2: "#2A2521",
        gold: "#C5A15B",
        crimson: "#782B32",
        stone: "#B4A58D",
        bronze: "#66503A",
        parchment: "#D7C8A9",
        ash: "#77736D",
        text: "#EFE7D8",
        muted: "#77736D",
        danger: "#782B32",
        ember: "#8A4A3A",
      },
      fontFamily: {
        sans: ['"Vazirmatn"', "Tahoma", "sans-serif"],
        display: ['"Lalezar"', '"Vazirmatn"', "serif"],
      },
      boxShadow: {
        soft: "0 8px 30px rgba(0,0,0,0.45)",
        card: "0 12px 40px rgba(0,0,0,0.5)",
        glow: "0 0 24px rgba(197,161,91,0.25)",
      },
      backgroundImage: {
        myth: "radial-gradient(ellipse at 30% 0%, rgba(197,161,91,0.12), transparent 55%), radial-gradient(ellipse at 80% 20%, rgba(120,43,50,0.1), transparent 50%)",
        goldframe:
          "linear-gradient(135deg, rgba(197,161,91,0.35), rgba(102,80,58,0.2), rgba(197,161,91,0.35))",
        sheen: "linear-gradient(110deg, transparent 40%, rgba(239,231,216,0.08) 50%, transparent 60%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sheen: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        fadeUp: "fadeUp 0.55s ease-out both",
        sheen: "sheen 3.5s linear infinite",
        pulseSoft: "pulseSoft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
