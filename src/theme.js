// src/theme.js - Purple Gradient Theme

export const theme = {
  // Background gradients
  gradients: {
    primary: 'bg-gradient-to-br from-purple-950 via-slate-900 to-purple-900',
    card: 'bg-gradient-to-br from-purple-900/30 to-slate-900/50',
    glow: 'from-purple-600/20 via-transparent to-indigo-600/20',
  },
  
  // Colors
  colors: {
    primary: 'purple',
    primaryLight: 'purple-400',
    primaryDark: 'purple-700',
    accent: 'indigo',
    background: 'slate-900',
    card: 'purple-900/30',
    border: 'purple-800/50',
    text: {
      primary: 'white',
      secondary: 'gray-300',
      muted: 'gray-400',
    },
  },
  
  // Buttons
  buttons: {
    primary: 'bg-purple-600 hover:bg-purple-700 text-white',
    secondary: 'bg-purple-800/50 hover:bg-purple-800 text-white',
    outline: 'border border-purple-600 text-purple-300 hover:bg-purple-800/50',
    white: 'bg-white text-purple-900 hover:bg-gray-100',
  },
  
  // Cards
  card: 'bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50 p-6 shadow-sm hover:shadow-md transition',
  
  // Inputs
  input: 'bg-slate-800 border border-purple-700 rounded-lg px-4 py-2 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500',
  
  // Select
  select: 'bg-slate-800 border border-purple-700 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500',
  
  // Tables
  table: {
    container: 'overflow-x-auto bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-800/50',
    header: 'bg-purple-900/50 border-b border-purple-800/50',
    row: 'border-b border-purple-800/30 hover:bg-purple-900/20 transition',
  },
}

// Helper function to get classes
export const tw = {
  gradient: theme.gradients.primary,
  card: theme.card,
  input: theme.input,
  select: theme.select,
  btnPrimary: theme.buttons.primary,
  btnSecondary: theme.buttons.secondary,
  btnOutline: theme.buttons.outline,
  btnWhite: theme.buttons.white,
}