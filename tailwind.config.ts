import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        unetBlue: "#327EE2",
        unetOrange: "#F28149",
        uvBg: "#f5f7fb",
        uvCard: "#ffffff",
        uvText: "#0f172a",
        uvMuted: "#64748b",
        uvBorder: "#e5e7eb",
      },
      boxShadow: {
        card: "0 6px 20px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
