// src/theme.js - One file to control entire app UI
export const theme = {
  colors: {
    primary: '#1f2937',      // Dark gray for buttons, headers
    secondary: '#4b5563',    // Medium gray
    background: '#f9fafb',   // Light gray background
    card: '#ffffff',         // White cards
    text: {
      primary: '#111827',    // Almost black
      secondary: '#6b7280',  // Gray
      muted: '#9ca3af',      // Light gray
    },
    border: '#e5e7eb',       // Border color
    success: '#10b981',      // Green
    error: '#ef4444',        // Red
    warning: '#f59e0b',      // Orange
  },
  spacing: {
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
  },
  fonts: {
    sans: 'Inter, system-ui, sans-serif',
    mono: 'monospace',
  },
}