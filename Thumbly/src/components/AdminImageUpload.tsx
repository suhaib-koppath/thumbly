import { useRef, useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'

export default function AdminImageUpload({ label, value, onChange }: { label: string; value: string; onChange: (image: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  function choose(file?: File) {
    setError('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) { setError('Choose a JPG, PNG, WebP, or GIF image.'); return }
    if (file.size > 5 * 1024 * 1024) { setError('Image must be 5 MB or smaller.'); return }
    const reader = new FileReader()
    reader.onload = () => { if (typeof reader.result === 'string') onChange(reader.result) }
    reader.readAsDataURL(file)
  }
  return <div className="sm:col-span-2"><p className="mb-2 text-sm font-semibold text-slate-700">{label}</p><div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4">{value ? <img src={value} alt={`${label} preview`} className="h-24 w-24 rounded-xl object-cover"/> : <div className="grid h-24 w-24 place-items-center rounded-xl bg-slate-100 text-slate-400"><ImagePlus size={28}/></div>}<div className="flex flex-wrap gap-2"><input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={event => choose(event.target.files?.[0])}/><button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Upload size={15}/>{value ? 'Replace image' : 'Upload image'}</button>{value && <button type="button" onClick={() => { onChange(''); if (input.current) input.current.value = '' }} className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"><Trash2 size={15}/>Remove</button>}</div><p className="w-full text-xs text-slate-500">JPG, PNG, WebP or GIF · up to 5 MB</p>{error && <p role="alert" className="w-full text-xs font-semibold text-red-600">{error}</p>}</div></div>
}
