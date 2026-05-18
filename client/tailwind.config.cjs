module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: '#0B0F19',
        surface: '#111827',
        card: '#161F2E',
        border: '#263041',
        primary: '#F3F4F6',
        muted: '#6B7280',
        accent: '#3B82F6',
        cyan: '#06B6D4',
        success: '#22C55E',
        warn: '#F59E0B'
      },
      boxShadow: {
        soft: '0 6px 20px rgba(2,6,23,0.5)'
      },
      borderRadius: {
        xl: '12px'
      }
    }
  },
  plugins: []
}
