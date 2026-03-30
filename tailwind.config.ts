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
        canvas: {
          bg: "#1a1a2e",
          surface: "#16213e",
          accent: "#0f3460",
          highlight: "#e94560",
          node: {
            starter: "#f59e0b",
            main: "#3b82f6",
            dessert: "#8b5cf6",
            tool: "#10b981",
          },
        },
      },
    },
  },
  plugins: [],
};
export default config;
