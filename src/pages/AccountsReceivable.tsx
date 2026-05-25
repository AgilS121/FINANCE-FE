import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { arApi } from '@/api/client'

interface AP { id:number; customer_name:string; invoice_no:string; date:string; due_date:string; amount:number; paid_amount:number; outstanding:number; status:string; days_overdue:number }
interface Aging { customer_name:string; current:number; days30:number; days60:number; days60plus:number; total:number }

const fmt = (n:number) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)
const statusColor: Record<string,string> = { unpaid:'bg-red-100 text-red-700',partial:'bg-yellow-100 text-yellow-700',paid:'bg-success-50 text-success-600'}

export default function AccountsReceivable() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [items, setItems] = useState<AP[]>([])
  const [aging, setAging] = useState<Aging[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [tab, setTab] = useState('list')
  const [loading, setLoading] = useState(true)
  const [payModal, setPayModal] = useState<AP | null>(null)
  const [newModal, setNewModal] = useState(false)
  const [payDate, setPayDate] = useState('')
  const [payAmt, setPayAmt] = useState('0')
  const [payMethod, setPayMethod] = useState('transfer')
  const [payRef, setPayRef] = useState('')
  const [newForm, setNewForm] = useState({ customer_name:'',invoice_no:'',date:'',due_date:'',amount:'' })
  const [saving, setSaving] = useState(false)
  const load = () => { setLoading(true); arApi.list(cid, statusFilter||undefined).then(setItems).catch(()=>{}).finally(()=>setLoading(false)) }
  const loadAging = () => { arApi.aging(cid).then(setAging).catch(()=>{}) }
  useEffect(() => { load(); loadAging() }, [cid, statusFilter])
  const recordPayment = async () => { if (!payModal) return; setSaving(true); try { await arApi.payment(payModal.id,{date:payDate,amount:+payAmt,method:payMethod,reference:payRef}); setPayModal(null); load() } catch { alert('Failed') } finally { setSaving(false) } }
  const createAP = async () => { setSaving(true); try { await arApi.create({...newForm,company_id:cid,amount:+newForm.amount}); setNewModal(false); load() } catch { alert('Failed') } finally { setSaving(false) } }
  const openPayModal = (item:AP) => { setPayModal(item); setPayDate(new Date().toISOString().slice(0,10)); setPayAmt(item.outstanding.toString()); setPayMethod('transfer'); setPayRef('') }
  const statuses = ['','unpaid','partial','paid']
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display font-bold text-navy-900">Accounts Receivable</h2>
        <button onClick={()=>setNewModal(true)} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">+ New AR</button>
      </div>
      <div className="flex gap-2">
        {['list','aging'].map(t=>(<button key={t} onClick={()=>setTab(t)} className={`px-4 py-2 text-sm rounded-lg font-medium ${tab===t?'bg-navy-500 text-white':'bg-white text-gray-600 shadow-card'}`}>{t==='list'?'AR List':'AR Aging'}</button>))}
      </div>
      {tab==='list' && (
        <>  
          <div className="flex gap-2">
            {statuses.map(s=>(<button key={s} onClick={()=>setStatusFilter(s)} className={`px-3 py-1 text-xs rounded-full font-medium ${statusFilter===s?'bg-navy-500 text-white':'bg-white text-gray-600 shadow-card'}`}>{s||'All'}</button>))}
          </div>
          {loading ? <p className="text-gray-400 text-sm">Loading...</p> : (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100"><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Invoice</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Due</th><th className="px-5 py-3 text-right">Amount</th><th className="px-5 py-3 text-right">Paid</th><th className="px-5 py-3 text-right">Outstanding</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Overdue</th><th className="px-5 py-3">Action</th></tr></thead>
                <tbody>{items.map(it=>(<tr key={it.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50"><td className="px-5 py-3 font-medium">{it.customer_name}</td><td className="px-5 py-3 font-mono">{it.invoice_no}</td><td className="px-5 py-3">{it.date}</td><td className="px-5 py-3">{it.due_date}</td><td className="px-5 py-3 text-right">{fmt(it.amount)}</td><td className="px-5 py-3 text-right">{fmt(it.paid_amount)}</td><td className="px-5 py-3 text-right font-medium">{fmt(it.outstanding)}</td><td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[it.status]||'bg-gray-100 text-gray-600'}`}>{it.status}</span></td><td className={`px-5 py-3 text-xs font-medium ${it.days_overdue>0?'text-danger-500':'text-gray-400'}`}>{it.days_overdue>0?it.days_overdue+'d':'-'}</td><td className="px-5 py-3">{it.status!=='paid'&&<button onClick={()=>openPayModal(it)} className="text-xs bg-navy-100 text-navy-700 px-2 py-1 rounded hover:bg-navy-200">Pay</button>}</td></tr>))}</tbody>
              </table>
            </div>
          )}
        </>
      )}
      {tab==='aging' && (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <table className="w-full text-sm"><thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100"><th className="px-5 py-3">Customer</th><th className="px-5 py-3 text-right">Current</th><th className="px-5 py-3 text-right">1-30 days</th><th className="px-5 py-3 text-right">31-60 days</th><th className="px-5 py-3 text-right">60+ days</th><th className="px-5 py-3 text-right">Total</th></tr></thead>
          <tbody>{aging.map((ag,i)=>(<tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50"><td className="px-5 py-3 font-medium">{ag.customer_name}</td><td className="px-5 py-3 text-right">{fmt(ag.current)}</td><td className="px-5 py-3 text-right">{fmt(ag.days30)}</td><td className="px-5 py-3 text-right">{fmt(ag.days60)}</td><td className="px-5 py-3 text-right text-danger-500 font-medium">{fmt(ag.days60plus)}</td><td className="px-5 py-3 text-right font-semibold">{fmt(ag.total)}</td></tr>))}</tbody>
          </table>
        </div>
      )}
      {payModal&&(
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-navy-900 mb-4">Record AR Payment</h3>
            <div className="space-y-3">
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Date</label><input type="date" value={payDate} onChange={e=>setPayDate(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Amount (max {fmt(payModal.outstanding)})</label><input type="number" value={payAmt} onChange={e=>setPayAmt(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Method</label><select value={payMethod} onChange={e=>setPayMethod(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"><option value="transfer">Transfer</option><option value="cash">Cash</option><option value="check">Check</option></select></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Reference</label><input value={payRef} onChange={e=>setPayRef(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
            </div>
            <div className="flex gap-2 justify-end mt-4"><button onClick={()=>setPayModal(null)} className="text-sm text-gray-500 px-4 py-2">Cancel</button><button onClick={recordPayment} disabled={saving} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">Record</button></div>
          </div>
        </div>
      )}
      {newModal&&(
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-navy-900 mb-4">New Accounts Receivable</h3>
            <div className="space-y-3">
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Customer Name</label><input value={newForm.customer_name} onChange={e=>setNewForm(f=>({...f,customer_name:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Invoice No</label><input value={newForm.invoice_no} onChange={e=>setNewForm(f=>({...f,invoice_no:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Date</label><input type="date" value={newForm.date} onChange={e=>setNewForm(f=>({...f,date:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Due Date</label><input type="date" value={newForm.due_date} onChange={e=>setNewForm(f=>({...f,due_date:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Amount</label><input type="number" value={newForm.amount} onChange={e=>setNewForm(f=>({...f,amount:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
            </div>
            <div className="flex gap-2 justify-end mt-4"><button onClick={()=>setNewModal(false)} className="text-sm text-gray-500 px-4 py-2">Cancel</button><button onClick={createAP} disabled={saving} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">Save</button></div>
          </div>
        </div>
      )}
    </div>
  )
}