import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#081432",
        muted: "#64708a",
        line: "#e5ebf5",
        brand: {
          50: "#eef3ff",
          500: "#3653ff",
          600: "#273bff",
          700: "#5f2eea"
        }
      },
      boxShadow: {
        panel: "0 24px 70px rgba(31, 48, 92, 0.10)",
        soft: "0 14px 40px rgba(33, 44, 75, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
