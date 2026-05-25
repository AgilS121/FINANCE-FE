import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { reportsApi } from '@/api/client'

interface ISRow { code:string; name:string; amount:number }
interface ISData { revenues:ISRow[]; expenses:ISRow[]; total_revenue:number; total_expense:number; net_income:number }

const fmt = (n:number) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)

export default function IncomeStatement() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(0)
  const [data, setData] = useState<ISData | null>(null)
  const [loading, setLoading] = useState(false)
  const load = async () => { setLoading(true); try { const d = await reportsApi.incomeStatement(cid,year,month||undefined); setData(d) } catch { alert('Failed') } finally { setLoading(false) } }
  return (
    <div className="p-6 space-y-6 print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <h2 className="text-xl font-display font-bold text-navy-900">Income Statement</h2>
        <div className="flex gap-2 items-center">
          <input type="number" value={year} onChange={e=>setYear(+e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-24"/>
          <select value={month} onChange={e=>setMonth(+e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value={0}>Full Year</option>
            {[1,2,3,4,5,6,7,8,9,10,11,12].map(m=><option key={m} value={m}>{new Date(2000,m-1).toLocaleString('default',{month:'long'})}</option>)}
          </select>
          <button onClick={load} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">Load</button>
          <button onClick={()=>window.print()} className="bg-white text-navy-500 border border-navy-200 text-sm font-medium px-4 py-2 rounded-lg hover:bg-navy-50 print:hidden">Print</button>
        </div>
      </div>
      {loading && <p className="text-gray-400 text-sm">Loading...</p>}
      {data && !loading && (
        <div className="space-y-4">
          <div className="print:text-center"><p className="font-display text-lg font-bold text-navy-900">Income Statement</p><p className="text-sm text-gray-500">{year} {month ? new Date(2000,month-1).toLocaleString('default',{month:'long'}) : 'Full Year'}</p></div>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-card p-5">
              <p className="font-semibold text-green-700 mb-3">Revenue</p>
              <table className="w-full text-sm">
                <tbody>{data.revenues.map((r,i)=>(<tr key={i} className="border-b border-gray-50"><td className="py-2 font-mono text-gray-600 text-xs">{r.code}</td><td className="py-2 text-gray-800">{r.name}</td><td className="py-2 text-right font-medium">{fmt(r.amount)}</td></tr>))}</tbody>
                <tfoot><tr className="border-t-2 border-green-200 font-bold"><td colSpan={2} className="py-2">Total Revenue</td><td className="py-2 text-right text-green-700">{fmt(data.total_revenue)}</td></tr></tfoot>
              </table>
            </div>
            <div className="bg-white rounded-xl shadow-card p-5">
              <p className="font-semibold text-red-700 mb-3">Expenses</p>
              <table className="w-full text-sm">
                <tbody>{data.expenses.map((r,i)=>(<tr key={i} className="border-b border-gray-50"><td className="py-2 font-mono text-gray-600 text-xs">{r.code}</td><td className="py-2 text-gray-800">{r.name}</td><td className="py-2 text-right font-medium">{fmt(r.amount)}</td></tr>))}</tbody>
                <tfoot><tr className="border-t-2 border-red-200 font-bold"><td colSpan={2} className="py-2">Total Expenses</td><td className="py-2 text-right text-red-700">{fmt(data.total_expense)}</td></tr></tfoot>
              </table>
            </div>
          </div>
          <div className={`bg-white rounded-xl shadow-card p-6 text-center ${data.net_income>=0?'border-2 border-success-500':'border-2 border-danger-500'}`}>
            <p className="text-sm text-gray-500 mb-1">Net Income</p>
            <p className={`text-4xl font-display font-bold ${data.net_income>=0?'text-success-600':'text-danger-500'}`}>{fmt(data.net_income)}</p>
          </div>
        </div>
      )}
    </div>
  )
}