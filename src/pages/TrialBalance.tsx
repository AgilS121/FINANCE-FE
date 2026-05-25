import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { reportsApi } from '@/api/client'

interface TBRow { code:string; name:string; type:string; normal_balance:string; total_debit:number; total_credit:number; balance:number }

const fmt = (n:number) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)
const typeColor: Record<string,string> = { asset:'bg-blue-50',liability:'bg-red-50',equity:'bg-purple-50',revenue:'bg-green-50',expense:'bg-orange-50'}

const downloadCSV = (rows: object[], filename: string) => {
  if (!rows.length) return
  const headers = Object.keys(rows[0] as object)
  const escVal = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
  const csv = [headers.join(','), ...rows.map(r => headers.map(h => escVal((r as any)[h])).join(','))].join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click()
  URL.revokeObjectURL(url)
}

export default function TrialBalance() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [year, setYear] = useState(new Date().getFullYear())
  const [rows, setRows] = useState<TBRow[]>([])
  const [loading, setLoading] = useState(false)
  const load = async () => { setLoading(true); try { const d = await reportsApi.trialBalance(cid,year); setRows(d) } catch { alert('Failed') } finally { setLoading(false) } }
  const totalDr = rows.reduce((s,r)=>s+r.total_debit,0)
  const totalCr = rows.reduce((s,r)=>s+r.total_credit,0)
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display font-bold text-navy-900">Trial Balance</h2>
        <div className="flex gap-2 items-center">
          <input type="number" value={year} onChange={e=>setYear(+e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-24"/>
          <button onClick={load} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">Load</button>
          <button onClick={()=>downloadCSV(rows,'trial-balance.csv')} className="bg-white text-navy-500 border border-navy-200 text-sm font-medium px-4 py-2 rounded-lg hover:bg-navy-50">Export CSV</button>
        </div>
      </div>
      {loading && <p className="text-gray-400 text-sm">Loading...</p>}
      {rows.length > 0 && !loading && (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100"><th className="px-5 py-3">Code</th><th className="px-5 py-3">Account Name</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Normal Balance</th><th className="px-5 py-3 text-right">Total Debit</th><th className="px-5 py-3 text-right">Total Credit</th><th className="px-5 py-3 text-right">Balance</th></tr></thead>
            <tbody>{rows.map((r,i)=>(<tr key={i} className={`border-b border-gray-50 last:border-0 ${typeColor[r.type]||''}`}><td className="px-5 py-3 font-mono">{r.code}</td><td className="px-5 py-3 font-medium">{r.name}</td><td className="px-5 py-3 capitalize text-gray-600">{r.type}</td><td className="px-5 py-3 capitalize text-gray-600">{r.normal_balance}</td><td className="px-5 py-3 text-right">{fmt(r.total_debit)}</td><td className="px-5 py-3 text-right">{fmt(r.total_credit)}</td><td className="px-5 py-3 text-right font-semibold">{fmt(r.balance)}</td></tr>))}</tbody>
            <tfoot><tr className="border-t-2 border-gray-300 font-bold bg-gray-50"><td colSpan={4} className="px-5 py-3">Grand Total</td><td className="px-5 py-3 text-right">{fmt(totalDr)}</td><td className="px-5 py-3 text-right">{fmt(totalCr)}</td><td className="px-5 py-3 text-right">{Math.abs(totalDr-totalCr)<0.01?<span className="text-success-600">Balanced</span>:<span className="text-danger-500">Unbalanced</span>}</td></tr></tfoot>
          </table>
        </div>
      )}
    </div>
  )
}