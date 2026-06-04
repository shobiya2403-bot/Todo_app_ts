export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#B8A5FF',
        secondary: '#FFD6A5',
        accent: '#C7F9CC',
        bordercolor: '#F1E5D1',
      },
      boxShadow: {
        card: '0 18px 60px rgba(45, 55, 72, 0.08)',
      },
      borderRadius: {
        xl: '24px',
      },
    },
  },
  plugins: [],
}
