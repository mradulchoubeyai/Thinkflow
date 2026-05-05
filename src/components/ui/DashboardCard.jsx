// src/components/ui/DashboardLayout.jsx
export function DashboardCard({ children, className = '' }) {
  return (
    <div className={`bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 shadow-sm hover:shadow-md transition ${className}`}>
      {children}
    </div>
  )
}

export function DashboardTable({ children }) {
  return (
    <div className="overflow-x-auto bg-slate-800/50 backdrop-blur-sm rounded-xl border border-gray-700">
      <table className="min-w-full">
        {children}
      </table>
    </div>
  )
}

export function DashboardInput({ className = '', ...props }) {
  return (
    <input
      className={`bg-slate-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 ${className}`}
      {...props}
    />
  )
}

export function DashboardSelect({ className = '', ...props }) {
  return (
    <select
      className={`bg-slate-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 ${className}`}
      {...props}
    />
  )
}