/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0F1F3D", "navy-2": "#1A2F57", gold: "#C9A24A",
        "gold-2": "#E3C878", cream: "#FBF8F1", ink: "#1B2333",
        muted: "#5D6678", line: "#E7E1D3", success: "#1E7F4F", error: "#B3261E"
      },
      fontFamily: { display: ["Cormorant Garamond", "Georgia", "serif"], sans: ["Inter", "Arial", "sans-serif"] },
      maxWidth: { content: "1120px", wide: "1280px" }
    }
  },
  plugins: []
};