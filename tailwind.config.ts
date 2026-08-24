import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        blush: {
          50: "#fff5f7",
          100: "#ffe4ea",
          200: "#ffc9d6",
          300: "#ffa3b8",
          400: "#fb6f92",
          500: "#f0426a",
          600: "#d92a56",
          700: "#b31f46",
          800: "#8f1c3c",
          900: "#781b37",
        },
        plum: {
          50: "#faf7fb",
          100: "#f1e9f4",
          200: "#e2d2e8",
          300: "#c8aad4",
          400: "#a879b8",
          500: "#87549c",
          600: "#6c3e80",
          700: "#573268",
          800: "#3f2249",
          900: "#2a1631",
        },
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Inter", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(120, 27, 55, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
