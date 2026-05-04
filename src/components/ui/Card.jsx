import { theme } from '../../theme'

export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-${theme.colors.card} rounded-${theme.borderRadius.md} border border-${theme.colors.border} p-${theme.spacing.md} shadow-${theme.spacing.sm} ${className}`}>
      {children}
    </div>
  )
}