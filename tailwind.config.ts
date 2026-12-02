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
        "brand-black": "#0D0D0D",
        "brand-surface": "#131313",
        "brand-gray": "#171717",
        "brand-card": "#1D1D1D",
        "brand-light": "#F4F2EE",
        "brand-light-card": "#FFFFFF",
        "brand-ink": "#0D0D0D",
        "brand-subtle": "#918E88",
        "brand-muted": "#5E5B56",
        "brand-text": "#EAE8E3",
        "brand-accent": "#C8B69E",
        "brand-accent-light": "#DDD0BE",
        "brand-blue": "#C8B69E",
        "surface-dark": "#131313",
        "card-surface": "#1D1D1D",
        "text-subtle": "#918E88",
        "text-primary": "#EAE8E3",
        "canvas-black": "#0D0D0D",
        "accent-blue": "#C8B69E",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      letterSpacing: {
        "tight-editorial": "-0.02em",
        "tighter-editorial": "-0.03em",
        "tightest-editorial": "-0.045em",
      },
      borderRadius: {
        "radius-sm": "6px",
        "radius-md": "10px",
        "radius-lg": "14px",
        "radius-xl": "18px",
      },
    },
  },
  plugins: [],
};
export default config;
