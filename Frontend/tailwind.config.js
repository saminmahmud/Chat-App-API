/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
	theme: {
		extend: {
			fontFamily: {
				sans: ["Inter", "Hind Siliguri", "system-ui", "sans-serif"],
			},
			colors: {
				app: "#18191a", // main background
				panel: "#242526", // sidebar background
				hover: "#3a3b3c", // inputs / incoming bubbles
				active: "#263951", // selected chat row
				brand: "#0084ff", // messenger blue
				muted: "#b0b3b8", // secondary text
				online: "#31a24c", // online dot
			},
		},
	},
	plugins: [],
};
