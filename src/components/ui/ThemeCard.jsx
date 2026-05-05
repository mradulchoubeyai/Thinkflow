// src/components/ui/ThemeCard.jsx
import { tw } from '../../theme'

export default function ThemeCard({ children, className = '', onClick }) {
  return (
    <div 
      className={`${tw.card} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}