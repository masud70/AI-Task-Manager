import type { Config } from "tailwindcss";

const config: Config = {
	content: [
		"./app/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./app/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./app/**/*.{js,ts,jsx,tsx,mdx}",	
		"./**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			// Add the following animation configuration
			keyframes: {
				"pulse-fast": {
					"0%, 100%": { opacity: "1" },
					"50%": { opacity: "0.2" },
				},
			},
			animation: {
				"pulse-fast":
					"pulse-fast 1.5s cubic-bezier(0.8, 0, 0.6, 1) infinite",
				"pulse-medium":
					"pulse-fast 1.5s cubic-bezier(0.6, 0, 0.6, 1) 0.5s infinite",
				"pulse-slow":
					"pulse-fast 1.5s cubic-bezier(0.4, 0, 0.6, 1) 1.0s infinite",
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
export default config;
