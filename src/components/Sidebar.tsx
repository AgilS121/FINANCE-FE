import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

const sections = [
  {
    label: null,
    items: [{ to: '/dashboard', label: 'Dashboard' }],
  },
  {
    label: 'Accounts',
    items: [{ to: '/accounts', label: 'Chart of Accounts' }],
  },
  {
    label: 'Transactions',
    items: [
      { to: '/journals', label: 'Journals' },
      { to: '/ledger',   label: 'General Ledger' },
    ],
  },
  {
    label: 'Payables & Receivables',
    items: [
      { to: '/ap', label: 'Accounts Payable' },
      { to: '/ar', label: 'Accounts Receivable' },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/reports/trial',   label: 'Trial Balance' },
      { to: '/reports/income',  label: 'Income Statement' },
      { to: '/reports/balance', label: 'Balance Sheet' },
    ],
  },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className="w-56 min-h-screen bg-navy-900 flex flex-col">
      <div className="px-5 py-6 border-b border-navy-700">
        <p className="text-white font-display font-bold text-lg leading-tight">Finance</p>
        <p className="text-navy-300 text-xs mt-0.5">feel-finance-be</p>
      </div>
      <nav className="flex-1 py-4 px-2 space-y-4">
        {sections.map((section, si) => (
          <div key={si}>
            {section.label && (
              <p className="text-navy-400 text-xs font-medium uppercase tracking-wider px-3 mb-1">{section.label}</p>
            )}
            <div className="space-y-0.5">
              {section.items.map(n => (
                <NavLink key={n.to} to={n.to}
                  className={({ isActive }) =>
                    `flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-navy-600 text-white font-medium' : 'text-navy-200 hover:bg-navy-800 hover:text-white'}`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-navy-700">
        <p className="text-navy-300 text-xs truncate mb-2">{user?.email}</p>
        <button onClick={() => { logout(); navigate('/login') }} className="text-xs text-danger-500 hover:text-danger-400">Sign out</button>
      </div>
    </aside>
  )
}
