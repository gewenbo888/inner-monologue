import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#06060a",
        ink2: "#0c0c14",
        ink3: "#13131e",
        bone: "#eee9f5",
        ash: "#3a3a4a",
        smoke: "#7a7a90",
        violet: "#8a6aff",
        violet2: "#a48bff",
        plum: "#5a3eba",
        mist: "#d8d0ff",
        glass: "rgba(255,255,255,0.04)",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Noto Serif SC"', "Georgia", "serif"],
        sans: ['"Inter"', '"Noto Sans SC"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.7s ease-out forwards",
        rise: "rise 0.55s cubic-bezier(.2,.9,.2,1) forwards",
        breathe: "breathe 6s ease-in-out infinite",
        drift: "drift 18s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        breathe: {
          "0%,100%": { opacity: "0.5", filter: "blur(20px)" },
          "50%": { opacity: "0.9", filter: "blur(28px)" },
        },
        drift: {
          "0%,100%": { transform: "translate(0,0)" },
          "50%": { transform: "translate(2%,-2%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
