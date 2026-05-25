import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { coaApi } from '@/api/client'

interface Account { id: number; code: string; name: string; type: string; category: string; normal_balance: string; is_active: boolean }

const typeGroups = ['asset','liability','equity','revenue','expense']
const typeLabel: Record<string,string> = { asset:'Aset',liability:'Kewajiban',equity:'Ekuitas',revenue:'Pendapatan',expense:'Beban'}
const typeBadge: Record<string,string> = { asset:'bg-blue-100 text-blue-700',liability:'bg-red-100 text-red-700',equity:'bg-purple-100 text-purple-700',revenue:'bg-green-100 text-green-700',expense:'bg-orange-100 text-orange-700'}
const emptyForm = { code:'',name:'',type:'asset',category:'',normal_balance:'debit'}

export default function ChartOfAccounts() {
  const { user } = useAuth()
  const cid = user?.company_id ?? 1
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Account | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const load = () => { setLoading(true); coaApi.list(cid).then(setAccounts).catch(() => {}).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [cid])
  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (a: Account) => { setEditing(a); setForm({ code: a.code, name: a.name, type: a.type, category: a.category, normal_balance: a.normal_balance }); setShowModal(true) }
  const save = async () => { setSaving(true); try { if (editing) await coaApi.update(editing.id, { ...form, company_id: cid }); else await coaApi.create({ ...form, company_id: cid }); setShowModal(false); load() } catch { alert('Failed') } finally { setSaving(false) } }
  const toggleActive = async (a: Account) => { try { await coaApi.update(a.id, { is_active: !a.is_active }); load() } catch { } }
  const seed = async () => { setSeeding(true); try { await coaApi.seed(cid); load() } catch { } finally { setSeeding(false) } }
  const grouped = typeGroups.reduce((acc, t) => { acc[t] = accounts.filter(a => a.type === t); return acc }, {} as Record<string,Account[]>)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display font-bold text-navy-900">Chart of Accounts</h2>
        <div className="flex gap-2">
          {accounts.length === 0 && (<button onClick={seed} disabled={seeding} className="bg-warning-500 hover:bg-warning-600 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">Seed Default COA</button>)}
          <button onClick={openCreate} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg">+ New Account</button>
        </div>
      </div>
      {loading ? <p className="text-gray-400 text-sm">Loading...</p> : (
        <div className="space-y-6">
          {typeGroups.map(type => grouped[type].length > 0 && (
            <div key={type} className="bg-white rounded-xl shadow-card overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100">
                <span className={`text-sm font-semibold px-2 py-0.5 rounded ${typeBadge[type]}`}>{typeLabel[type]}</span>
              </div>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="px-5 py-3 font-medium">Code</th><th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Category</th><th className="px-5 py-3 font-medium">Normal Balance</th>
                  <th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Actions</th>
                </tr></thead>
                <tbody>{grouped[type].map(a => (
                  <tr key={a.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                    <td className="px-5 py-3 font-mono text-gray-700">{a.code}</td>
                    <td className="px-5 py-3 text-gray-900 font-medium">{a.name}</td>
                    <td className="px-5 py-3 text-gray-500">{a.category}</td>
                    <td className="px-5 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${a.normal_balance==='debit'?'bg-blue-100 text-blue-700':'bg-green-100 text-green-700'}`}>{a.normal_balance}</span></td>
                    <td className="px-5 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${a.is_active?'bg-success-50 text-success-600':'bg-gray-100 text-gray-500'}`}>{a.is_active?'Active':'Inactive'}</span></td>
                    <td className="px-5 py-3"><div className="flex gap-2"><button onClick={()=>openEdit(a)} className="text-xs text-navy-500 hover:text-navy-700">Edit</button><button onClick={()=>toggleActive(a)} className="text-xs text-gray-400 hover:text-gray-600">{a.is_active?'Deactivate':'Activate'}</button></div></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ))}
          {accounts.length === 0 && (<div className="bg-white rounded-xl shadow-card p-10 text-center text-gray-400 text-sm">No accounts found.</div>)}
        </div>
      )}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-display font-bold text-navy-900 mb-4">{editing?'Edit Account':'New Account'}</h3>
            <div className="space-y-4">
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Code</label><input value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Name</label><input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Type</label><select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">{typeGroups.map(t=><option key={t} value={t}>{typeLabel[t]}</option>)}</select></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Category</label><input value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"/></div>
              <div><label className="block text-xs font-medium text-gray-700 mb-1">Normal Balance</label><select value={form.normal_balance} onChange={e=>setForm(f=>({...f,normal_balance:e.target.value}))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"><option value="debit">Debit</option><option value="credit">Credit</option></select></div>
            </div>
            <div className="flex gap-2 justify-end mt-6">
              <button onClick={()=>setShowModal(false)} className="text-sm text-gray-500 px-4 py-2">Cancel</button>
              <button onClick={save} disabled={saving} className="bg-navy-500 hover:bg-navy-600 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">{saving?'Saving...':'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}