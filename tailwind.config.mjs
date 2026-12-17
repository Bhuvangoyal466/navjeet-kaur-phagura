/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx}"],
  theme: {
    extend: {
      colors: Object.fromEntries(
        ["navy", "navy-2", "gold", "gold-2", "gold-ink", "cream", "ink", "muted", "line", "success", "error"]
          .map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`])
      ),
      fontFamily: { display: ["Cormorant Garamond", "Georgia", "serif"], sans: ["Inter", "Arial", "sans-serif"] },
      maxWidth: { content: "1120px", wide: "1280px" }
    }
  },
  plugins: []
};
