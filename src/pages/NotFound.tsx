import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <div className="text-7xl font-black text-amber-400">404</div>
      <h1 className="mt-2 text-2xl font-black text-white">هذي الطريق مسدودة!</h1>
      <p className="mt-2 text-slate-400">الصفحة اللي تلوج عليها ماهيش موجودة — ربما تغيرت أو تحذفت.</p>
      <Link to="/" className="mt-6 inline-block px-6 py-3 rounded-xl bg-amber-400 text-[#0f1b2d] font-extrabold hover:bg-amber-300">ارجع للطريق الصحيح 🏠</Link>
    </div>
  )
}
