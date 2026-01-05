// import React, { useEffect, useState } from 'react'

// export default function NavBar({ role = 'Doctor' }) {
//   const [dark, setDark] = useState(true)

//   useEffect(() => {
//     const root = document.documentElement
//     if (dark) root.classList.add('dark')
//     else root.classList.remove('dark')
//   }, [dark])

//   return (
//     <header className="w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
//       <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
//         {/* Left */}
//         <div className="flex items-center gap-2">
//           <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-bold">
//             MW
//           </div>
//           <div>
//             <div className="text-sm font-semibold tracking-wide">
//               MediWatch
//             </div>
//             <div className="text-[11px] text-slate-400">
//               Intelligent Remote Monitoring
//             </div>
//           </div>
//         </div>

//         {/* Center */}
//         <div className="hidden sm:flex items-center gap-6 text-xs text-slate-300">
//           <span className="medi-badge">
//             <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
//             Device Online
//           </span>
//           <span className="flex items-center gap-2">
//             <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
//             Live vitals every 1–2s
//           </span>
//           <a
//             href="https://meet.jit.si/MediWatchTeleconsult"
//             target="_blank"
//             rel="noreferrer"
//             className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/60 hover:bg-emerald-500/20 transition"
//           >
//             Start Teleconsult (Jitsi)
//           </a>
//         </div>

//         {/* Right: role + dark toggle */}
//         <div className="flex items-center gap-3">
//           <div className="text-right">
//             <div className="text-xs font-semibold">{role} view</div>
//             <div className="text-[11px] text-slate-400">
//               Remote monitoring
//             </div>
//           </div>
//           <button
//             onClick={() => setDark(d => !d)}
//             className="relative inline-flex h-7 w-12 items-center rounded-full bg-slate-800 border border-slate-600 text-[10px] px-1"
//           >
//             <span
//               className={
//                 'absolute h-5 w-5 rounded-full bg-slate-100 shadow-md transform transition-transform ' +
//                 (dark ? 'translate-x-6' : 'translate-x-0')
//               }
//             />
//             <span className="relative flex-1 text-center text-slate-300">
//               ☀
//             </span>
//             <span className="relative flex-1 text-center text-slate-900">
//               🌙
//             </span>
//           </button>
//         </div>
//       </div>
//     </header>
//   )
// }
import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function NavBar({ role = 'Doctor' }) {
  const [dark, setDark] = useState(true)
  const [me, setMe] = useState(null)

  const token = localStorage.getItem('mw_token')

  useEffect(() => {
    const root = document.documentElement
    if (dark) root.classList.add('dark')
    else root.classList.remove('dark')
  }, [dark])

  // 🔐 Load logged-in user if token exists
  useEffect(() => {
    if (!token) return
    axios
      .get('http://localhost:8000/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => setMe(res.data))
      .catch(() => setMe(null))
  }, [])

  const logout = () => {
    localStorage.removeItem('mw_token')
    window.location.href = '/'
  }

  return (
    <header className="w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">

        {/* Left */}
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-bold">
            MW
          </div>
          <div>
            <div className="text-sm font-semibold">MediWatch</div>
            <div className="text-[11px] text-slate-400">
              Intelligent Remote Monitoring
            </div>
          </div>
        </div>

        {/* Center */}
        <div className="hidden sm:flex items-center gap-6 text-xs text-slate-300">
          <span className="medi-badge">
            <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
            Device Online
          </span>
          <a
            href="https://meet.jit.si/MediWatchTeleconsult"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/60"
          >
            Start Teleconsult
          </a>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3 text-xs">
          {me && (
            <div className="text-right">
              <div className="font-semibold">
                {me.username}
              </div>
              <div className="text-slate-400 capitalize">
                {me.role} view
              </div>
            </div>
          )}

          <button
            onClick={() => setDark(d => !d)}
            className="relative inline-flex h-7 w-12 items-center rounded-full bg-slate-800 border border-slate-600"
          >
            <span
              className={
                'absolute h-5 w-5 rounded-full bg-slate-100 transition ' +
                (dark ? 'translate-x-6' : 'translate-x-0')
              }
            />
          </button>

          {me && (
            <button
              onClick={logout}
              className="px-3 py-1 rounded bg-red-600 hover:bg-red-700"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
