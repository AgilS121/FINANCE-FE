import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { reportsApi } from '@/api/client'
import { useNavigate } from 'react-router-dom'

interface DashboardData {
  ap_outstanding: number
  ar_outstanding: number
  ap_overdue_count: number
  ar_overdue_count: number
  journals_this_year: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

function Card({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl shadow-card p-5">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-display font-bold mt-1 ${color ?? 'text-navy-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [d, setD] = useState<DashboardData | null>(null)

  useEffect(() => {
    if (user?.company_id) reportsApi.dashboard(user.company_id).then(setD).catch(() => {})
  }, [user])

  const quickLinks = [
    { label: 'New Journal Entry',    path: '/journals' },
    { label: 'Record AP Payment',    path: '/ap' },
    { label: 'Record AR Payment',    path: '/ar' },
    { label: 'View Reports',         path: '/reports/trial' },
  ]

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-xl font-display font-bold text-navy-900">Dashboard</h2>
      {d ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <Card label="AP Outstanding"    value={fmt(d.ap_outstanding)}    />
            <Card label="AR Outstanding"    value={fmt(d.ar_outstanding)}    />
            <Card label="AP Overdue"        value={d.ap_overdue_count}       color="text-danger-500" />
            <Card label="AR Overdue"        value={d.ar_overdue_count}       color="text-danger-500" />
            <Card label="Journals This Year" value={d.journals_this_year}   />
          </div>

          <div className="bg-white rounded-xl shadow-card p-5">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-4">Quick Actions</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {quickLinks.map(q => (
                <button key={q.path} onClick={() => navigate(q.path)}
                  className="bg-navy-50 hover:bg-navy-100 text-navy-700 text-sm font-medium rounded-lg px-4 py-3 transition-colors text-left">
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <p className="text-gray-400 text-sm">Loading...</p>
      )}
    </div>
  )
}
