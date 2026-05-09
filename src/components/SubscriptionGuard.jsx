// src/components/SubscriptionGuard.jsx

export default function SubscriptionGuard({ children, feature }) {
  // TEMPORARY: Bypass all subscription checks
  return <>{children}</>;
}