import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          black: "#181716",
          header: "#181716",
          ink: "#181716",
          charcoal: "#333333",
          muted: "#6F6F6F",
          border: "#E2E2E2",
          surface: "#F4F4F4",
          red: "#DC0000",
          darkRed: "#B30000",
          blue: "#007AC8",
          darkBlue: "#005F9E",
          goldBorder: "#E5DFC5",
        },
      },
      fontFamily: {
        serif: ["'Merriweather'", "Georgia", "Cambria", "'Times New Roman'", "serif"],
        sans: ["'Work Sans'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "sans-serif"],
        masthead: ["'Playfair Display'", "Georgia", "'Times New Roman'", "serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
