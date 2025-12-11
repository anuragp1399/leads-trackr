/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // Forces light mode unless 'dark' class is manually added
    theme: {
        extend: {},
    },
    plugins: [],
}
