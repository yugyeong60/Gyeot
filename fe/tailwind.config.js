/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Pretendard", "ui-sans-serif", "system-ui", "sans-serif"],
                jua: ["Jua", "sans-serif"],
                pretendard: ["Pretendard", "sans-serif"],
                binggrae: ["Binggrae", "sans-serif"],
            },
            colors: {
                border: "hsl(var(--border))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
            },
            borderRadius: {
                lg: "var(--radius)",
            },
        },
    },
    plugins: [],
}
