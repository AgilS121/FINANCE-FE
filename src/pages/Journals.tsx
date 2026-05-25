import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { journalsApi, coaApi } from '@/api/client'

interface Account { id: number; code: string; name: string }
interface JournalLine { account_id: number; account_name?: string; description: string; debit: number; credit: number }
interface Journal { id: number; journal_no: string; date: string; description: string; source: string; lines_count: number; status: string; lines?: JournalLine[] }

const fmt = (n: number) => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)
const sourceBadge: Record<string,string> = { manual:'bg-gray-100 text-gray-700',ap:'bg-blue-100 text-blue-700',ar:'bg-green-100 text-green-700',payroll:'bg-purple-100 text-purple-700'}
const emptyLine: JournalLine = { account_id:0, description:'', debit:0, credit:0 }

export default function Journals() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [journals, setJournals] = useState<Journal[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [viewModal, setViewModal] = useState<Journal | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [lines, setLines] = useState<JournalLine[]>([{...emptyLine},{...emptyLine}])
  const [saving, setSaving] = useState(false)
  const load = () => { setLoading(true); journalsApi.list(cid).then(setJournals).catch(()=>{}).finally(()=>setLoading(false)) }
  useEffect(() => { load(); coaApi.list(cid).then(setAccounts).catch(()=>{}) }, [cid])
  const openNew = () => { setNewDate(new Date().toISOString().slice(0,10)); setNewDesc(''); setLines([{...emptyLine},{...emptyLine}]); setShowNew(true) }
  const totalDebit = lines.reduce((s,l)=>s+(+l.debit||0),0)
  const totalCredit = lines.reduce((s,l)=>s+(+l.credit||0),0)
  const balanced = Math.abs(totalDebit-totalCredit)<0.01
  const setLine = (i:number,f:keyof JournalLine,v:string|number) => setLines(ls=>ls.map((l,idx)=>idx===i?{...l,[f]:v}:l))
  const addLine = () => setLines(ls=>[...ls,{...emptyLine}])
  const removeLine = (i:number) => setLines(ls=>ls.filter((_,idx)=>idx!==i))
  const save = async () => { if(!balanced)return; setSaving(true); try { await journalsApi.create({company_id:cid,date:newDate,description:newDesc,lines}); setShowNew(false); load() } catch { alert('Failed') } finally { setSaving(false) } }
  const voidJournal = async (jnl:Journal) => { if(!confirm('Void this journal?'))return; try { await journalsApi.void(jnl.id); load() } catch { } }
  const viewDetail = async (jnl:Journal) => { const full = await journalsApi.get(jnl.id); setViewModal(full) }
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display font-bold text-navy-900">Journals</h2>
        <button onClick={openNew} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">+ New Journal Entry</button>
      </div>
      {loading ? <p className="text-gray-400 text-sm">Loading...</p> : (
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100"><th className="px-5 py-3">Journal No</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Description</th><th className="px-5 py-3">Source</th><th className="px-5 py-3">Lines</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th></tr></thead>
            <tbody>{journals.map(jnl=>(
              <tr key={jnl.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                <td className="px-5 py-3 font-mono">{jnl.journal_no}</td>
                <td className="px-5 py-3">{jnl.date}</td>
                <td className="px-5 py-3">{jnl.description}</td>
                <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sourceBadge[jnl.source]||'bg-gray-100 text-gray-700'}`}>{jnl.source}</span></td>
                <td className="px-5 py-3">{jnl.lines_count}</td>
                <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${jnl.status==='posted'?'bg-success-50 text-success-600':'bg-danger-50 text-danger-500'}`}>{jnl.status}</span></td>
                <td className="px-5 py-3"><div className="flex gap-2"><button onClick={()=>viewDetail(jnl)} className="text-xs text-navy-500 hover:text-navy-700">View</button>{jnl.status==='posted'&&<button onClick={()=>voidJournal(jnl)} className="text-xs text-danger-500">Void</button>}</div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {viewModal&&(
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold text-navy-900">{viewModal.journal_no}</h3><button onClick={()=>setViewModal(null)} className="text-gray-400 text-xl">x</button></div>
            <table className="w-full text-sm"><thead><tr className="text-xs text-gray-400 border-b text-left"><th className="px-3 py-2">Account</th><th className="px-3 py-2">Desc</th><th className="px-3 py-2 text-right">Debit</th><th className="px-3 py-2 text-right">Credit</th></tr></thead>
            <tbody>{(viewModal.lines||[]).map((l,i)=>(<tr key={i} className="border-b border-gray-50"><td className="px-3 py-2 font-mono">{l.account_name}</td><td className="px-3 py-2">{l.description}</td><td className="px-3 py-2 text-right">{l.debit>0?fmt(l.debit):'-'}</td><td className="px-3 py-2 text-right">{l.credit>0?fmt(l.credit):'-'}</td></tr>))}</tbody>
            <tfoot><tr className="border-t-2 font-semibold"><td colSpan={2} className="px-3 py-2">Total</td><td className="px-3 py-2 text-right">{fmt((viewModal.lines||[]).reduce((s,l)=>s+l.debit,0))}</td><td className="px-3 py-2 text-right">{fmt((viewModal.lines||[]).reduce((s,l)=>s+l.credit,0))}</td></tr></tfoot></table>
          </div>
        </div>
      )}
      {showNew&&(
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-navy-900 mb-4">New Journal Entry</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Date</label><input type="date" value={newDate} onChange={e=>setNewDate(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Description</label><input value={newDesc} onChange={e=>setNewDesc(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
            </div>
            <table className="w-full text-sm mb-3"><thead><tr className="text-xs text-gray-400 border-b text-left"><th className="py-2">Account</th><th className="py-2 px-2">Desc</th><th className="py-2 px-2">Debit</th><th className="py-2 px-2">Credit</th><th></th></tr></thead>
            <tbody>{lines.map((l,i)=>(<tr key={i}><td className="py-1 pr-2"><select value={l.account_id} onChange={e=>setLine(i,'account_id',+e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"><option value={0}>--</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.code} {a.name}</option>)}</select></td><td className="py-1 px-2"><input value={l.description} onChange={e=>setLine(i,'description',e.target.value)} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"/></td><td className="py-1 px-2"><input type="number" value={l.debit||''} onChange={e=>setLine(i,'debit',e.target.value)} className="w-28 border border-gray-300 rounded px-2 py-1.5 text-sm text-right"/></td><td className="py-1 px-2"><input type="number" value={l.credit||''} onChange={e=>setLine(i,'credit',e.target.value)} className="w-28 border border-gray-300 rounded px-2 py-1.5 text-sm text-right"/></td><td>{lines.length>2&&<button onClick={()=>removeLine(i)} className="text-danger-500 text-xs px-1">x</button>}</td></tr>))}</tbody>
            <tfoot><tr className={`border-t-2 ${balanced?'border-success-500':'border-danger-500'}`}><td colSpan={2} className="py-2 text-xs">Total {balanced?<span className="text-success-600">(Balanced)</span>:<span className="text-danger-500">(Unbalanced)</span>}</td><td className="py-2 px-2 text-right font-medium">{fmt(totalDebit)}</td><td className="py-2 px-2 text-right font-medium">{fmt(totalCredit)}</td><td></td></tr></tfoot></table>
            <button onClick={addLine} className="text-xs text-navy-500 mb-4">+ Add Line</button>
            <div className="flex gap-2 justify-end"><button onClick={()=>setShowNew(false)} className="text-sm text-gray-500 px-4 py-2">Cancel</button><button onClick={save} disabled={saving||!balanced} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">{saving?'Saving...':'Save'}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}