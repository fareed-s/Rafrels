/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00f5ff',
        'primary-dark': '#00a8cc',
        secondary: '#9d4edd',
        'secondary-dark': '#7b2cbf',
        accent: '#ff006e',
        'admin-accent': '#f59e0b',
        dark: '#0d1b2a',
        darker: '#070f1c',
        light: '#e2eaf0',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #00f5ff 0%, #9d4edd 100%)',
        'gradient-admin': 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        'gradient-accent': 'linear-gradient(135deg, #ff006e 0%, #ff4081 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

