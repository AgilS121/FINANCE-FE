import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Sidebar from '@/components/Sidebar'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import ChartOfAccounts from '@/pages/ChartOfAccounts'
import Journals from '@/pages/Journals'
import GeneralLedger from '@/pages/GeneralLedger'
import AccountsPayable from '@/pages/AccountsPayable'
import AccountsReceivable from '@/pages/AccountsReceivable'
import TrialBalance from '@/pages/TrialBalance'
import IncomeStatement from '@/pages/IncomeStatement'
import BalanceSheet from '@/pages/BalanceSheet'

function AppShell() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 bg-gray-100 min-h-screen overflow-auto">
        <Routes>
          <Route path="/"                  element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"         element={<Dashboard />} />
          <Route path="/accounts"          element={<ChartOfAccounts />} />
          <Route path="/journals"          element={<Journals />} />
          <Route path="/ledger"            element={<GeneralLedger />} />
          <Route path="/ap"                element={<AccountsPayable />} />
          <Route path="/ar"                element={<AccountsReceivable />} />
          <Route path="/reports/trial"     element={<TrialBalance />} />
          <Route path="/reports/income"    element={<IncomeStatement />} />
          <Route path="/reports/balance"   element={<BalanceSheet />} />
        </Routes>
      </main>
    </div>
  )
}

function RootRouter() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*"     element={user ? <AppShell /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RootRouter />
      </BrowserRouter>
    </AuthProvider>
  )
}
