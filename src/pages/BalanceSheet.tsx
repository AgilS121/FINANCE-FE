import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { reportsApi } from '@/api/client'

interface BSRow { code:string; name:string; amount:number }
interface BSData { assets:BSRow[]; liabilities:BSRow[]; equity:BSRow[]; total_assets:number; total_liabilities:number; total_equity:number }

const fmt = (n:number) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)

function Section({ title, rows, total, color }: { title:string; rows:BSRow[]; total:number; color:string }) {
  return (
    <div className="bg-white rounded-xl shadow-card p-5">
      <p className={`font-semibold mb-3 ${color}`}>{title}</p>
      <table className="w-full text-sm">
        <tbody>{rows.map((r,i)=>(<tr key={i} className="border-b border-gray-50 last:border-0"><td className="py-2 font-mono text-gray-500 text-xs">{r.code}</td><td className="py-2 text-gray-800">{r.name}</td><td className="py-2 text-right font-medium">{fmt(r.amount)}</td></tr>))}</tbody>
        <tfoot><tr className="border-t-2 border-gray-200 font-bold"><td colSpan={2} className="py-2">Total {title}</td><td className="py-2 text-right">{fmt(total)}</td></tr></tfoot>
      </table>
    </div>
  )
}

export default function BalanceSheet() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [year, setYear] = useState(new Date().getFullYear())
  const [data, setData] = useState<BSData | null>(null)
  const [loading, setLoading] = useState(false)
  const load = async () => { setLoading(true); try { const d = await reportsApi.balanceSheet(cid,year); setData(d) } catch { alert('Failed') } finally { setLoading(false) } }
  const balanced = data ? Math.abs(data.total_assets - (data.total_liabilities + data.total_equity)) < 0.01 : false
  return (
    <div className="p-6 space-y-6 print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <h2 className="text-xl font-display font-bold text-navy-900">Balance Sheet / Neraca</h2>
        <div className="flex gap-2 items-center">
          <input type="number" value={year} onChange={e=>setYear(+e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-24"/>
          <button onClick={load} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">Load</button>
          <button onClick={()=>window.print()} className="bg-white text-navy-500 border border-navy-200 text-sm font-medium px-4 py-2 rounded-lg hover:bg-navy-50 print:hidden">Print</button>
        </div>
      </div>
      {loading && <p className="text-gray-400 text-sm">Loading...</p>}
      {data && !loading && (
        <div className="space-y-4">
          <div className="print:text-center"><p className="font-display text-lg font-bold text-navy-900">Neraca</p><p className="text-sm text-gray-500">Per 31 Desember {year}</p></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Section title="Assets" rows={data.assets} total={data.total_assets} color="text-blue-700" />
            <Section title="Liabilities" rows={data.liabilities} total={data.total_liabilities} color="text-red-700" />
            <Section title="Equity" rows={data.equity} total={data.total_equity} color="text-purple-700" />
          </div>
          <div className={`bg-white rounded-xl shadow-card p-5 flex items-center justify-between ${balanced?'border-2 border-success-500':'border-2 border-danger-500'}`}>
            <div>
              <p className="text-sm text-gray-500">Total Assets</p>
              <p className="text-xl font-bold text-navy-900">{fmt(data.total_assets)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Liabilities + Equity</p>
              <p className="text-xl font-bold text-navy-900">{fmt(data.total_liabilities + data.total_equity)}</p>
            </div>
            <div className={`text-lg font-bold px-4 py-2 rounded-lg ${balanced?'text-success-600 bg-success-50':'text-danger-500 bg-danger-50'}`}>{balanced?'Balanced':'Unbalanced'}</div>
          </div>
        </div>
      )}
    </div>
  )
}