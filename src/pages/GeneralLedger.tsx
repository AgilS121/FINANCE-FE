import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { journalsApi, coaApi } from '@/api/client'

interface Account { id: number; code: string; name: string; type: string; normal_balance: string }
interface LedgerEntry { journal_id: number; journal_no: string; date: string; description: string; debit: number; credit: number; running_balance: number }
interface LedgerData { account: Account; opening_balance: number; entries: LedgerEntry[]; total_debit: number; total_credit: number; closing_balance: number }

const fmt = (n: number) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)

export default function GeneralLedger() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [accounts, setAccounts] = useState<Account[]>([])
  const [selAccId, setSelAccId] = useState<number>(0)
  const [dateFrom, setDateFrom] = useState(new Date().getFullYear() + '-01-01')
  const [dateTo, setDateTo] = useState(new Date().getFullYear() + '-12-31')
  const [data, setData] = useState<LedgerData | null>(null)
  const [loading, setLoading] = useState(false)
  useEffect(() => { coaApi.list(cid).then(setAccounts).catch(()=>{}) }, [cid])
  const load = async () => {
    if (!selAccId) return
    setLoading(true)
    try { const d = await journalsApi.ledger(cid, selAccId, dateFrom, dateTo); setData(d) }
    catch { alert('Failed to load ledger') }
    finally { setLoading(false) }
  }
  return (
    <div className="p-6 space-y-6">
      <h2 className="text-xl font-display font-bold text-navy-900">General Ledger</h2>
      <div className="bg-white rounded-xl shadow-card p-5">
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div><label className="block text-xs font-medium text-gray-700 mb-1">Account</label><select value={selAccId} onChange={e=>setSelAccId(+e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"><option value={0}>-- Select Account --</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}</select></div>
          <div><label className="block text-xs font-medium text-gray-700 mb-1">From</label><input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
          <div><label className="block text-xs font-medium text-gray-700 mb-1">To</label><input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
          <div className="flex items-end"><button onClick={load} className="w-full bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">Load</button></div>
        </div>
        {data && (<div className="mb-2 text-sm text-gray-600">{data.account.code} — {data.account.name} | Type: {data.account.type} | Normal Balance: {data.account.normal_balance}</div>)}
      </div>
      {loading && <p className="text-gray-400 text-sm">Loading...</p>}
      {data && !loading && (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100">
              <th className="px-5 py-3">Date</th><th className="px-5 py-3">Journal No</th><th className="px-5 py-3">Description</th><th className="px-5 py-3 text-right">Debit</th><th className="px-5 py-3 text-right">Credit</th><th className="px-5 py-3 text-right">Balance</th>
            </tr></thead>
            <tbody>
              <tr className="bg-gray-50 border-b border-gray-100"><td className="px-5 py-2 text-gray-500" colSpan={5}>Opening Balance</td><td className="px-5 py-2 text-right font-medium">{fmt(data.opening_balance)}</td></tr>
              {data.entries.map((e,i)=>(
                <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-600">{e.date}</td>
                  <td className="px-5 py-3 font-mono text-gray-700">{e.journal_no}</td>
                  <td className="px-5 py-3 text-gray-900">{e.description}</td>
                  <td className="px-5 py-3 text-right">{e.debit>0?fmt(e.debit):'-'}</td>
                  <td className="px-5 py-3 text-right">{e.credit>0?fmt(e.credit):'-'}</td>
                  <td className="px-5 py-3 text-right font-medium">{fmt(e.running_balance)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr className="border-t-2 border-gray-200 font-semibold bg-gray-50"><td className="px-5 py-3" colSpan={3}>Totals / Closing Balance</td><td className="px-5 py-3 text-right">{fmt(data.total_debit)}</td><td className="px-5 py-3 text-right">{fmt(data.total_credit)}</td><td className="px-5 py-3 text-right">{fmt(data.closing_balance)}</td></tr></tfoot>
          </table>
        </div>
      )}
    </div>
  )
}