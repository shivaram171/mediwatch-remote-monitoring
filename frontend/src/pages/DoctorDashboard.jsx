// // frontend/src/pages/DoctorDashboard.jsx
// import React, { useEffect, useState } from 'react'
// import axios from 'axios'
// import LiveChart from '../components/LiveChart'
// import AlertPopup from '../components/AlertPopup'
// import NavBar from '../components/NavBar'

// export default function DoctorDashboard() {
//   const token = localStorage.getItem('mw_token')
//   const [patients, setPatients] = useState([])
//   const [selected, setSelected] = useState(null)
//   const [readings, setReadings] = useState([])
//   const [alerts, setAlerts] = useState([])

//   // Load patients for this doctor (now includes user info + contacts)
//   useEffect(() => {
//     if (!token) return
//     axios
//       .get('http://localhost:8000/patients', {
//         headers: { Authorization: `Bearer ${token}` }
//       })
//       .then(r => setPatients(r.data))
//       .catch(err => {
//         console.error('Failed to load patients', err)
//       })
//   }, [token])

//   // Live WebSocket stream (readings + alerts)
//   useEffect(() => {
//     const ws = new WebSocket('ws://localhost:8000/ws')

//     ws.onopen = () => console.log('WS connected (doctor)')

//     ws.onmessage = e => {
//       try {
//         const d = JSON.parse(e.data)
//         if (d.type === 'reading') {
//           // if a patient is selected, keep only that patient’s readings
//           if (!selected || d.reading.patient_id === selected.id) {
//             setReadings(r => [d.reading, ...r].slice(0, 200))
//           }
//         } else if (d.type === 'alert') {
//           setAlerts(a => [d.alert, ...a].slice(0, 200))
//         }
//       } catch (err) {
//         console.error('WS parse error', err)
//       }
//     }

//     ws.onerror = err => console.error('WS error', err)

//     return () => ws.close()
//   }, [selected])

//   const handleSelectPatient = p => {
//     setSelected(p)
//     setReadings([]) // clear chart when changing patient
//   }

//   const selectedContacts = selected?.emergency_contacts || []
//   const selectedName =
//     selected?.user?.full_name ||
//     selected?.user?.username ||
//     (selected ? `Patient ${selected.id}` : '')

//   return (
//     <div className="min-h-screen flex flex-col">
//       <NavBar role="Doctor" />

//       <div className="max-w-6xl mx-auto flex-1 p-4 grid grid-cols-4 gap-4">
//         {/* LEFT: patient list */}
//         <aside className="col-span-1 rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3 flex flex-col">
//           <div className="text-sm font-semibold mb-3">Patients</div>
//           {patients.length === 0 && (
//             <div className="text-xs text-slate-500">
//               No patients assigned yet.
//             </div>
//           )}
//           <div className="space-y-2 overflow-y-auto">
//             {patients.map(p => {
//               const contactCount = (p.emergency_contacts || []).length
//               const isActive = selected?.id === p.id
//               const name =
//                 p.user?.full_name || p.user?.username || `Patient ${p.id}`
//               return (
//                 <button
//                   key={p.id}
//                   onClick={() => handleSelectPatient(p)}
//                   className={
//                     'w-full text-left px-3 py-2 rounded-xl border text-sm transition ' +
//                     (isActive
//                       ? 'bg-sky-500/10 border-sky-400 text-slate-50'
//                       : 'bg-slate-900/70 border-slate-700/70 text-slate-200 hover:bg-slate-800')
//                   }
//                 >
//                   <div className="font-medium">{name}</div>
//                   <div className="text-[11px] text-slate-400">
//                     ID: {p.id} •{' '}
//                     {contactCount === 0
//                       ? 'no emergency contacts'
//                       : contactCount === 1
//                       ? '1 emergency contact'
//                       : `${contactCount} emergency contacts`}
//                   </div>
//                 </button>
//               )
//             })}
//           </div>
//         </aside>

//         {/* RIGHT: charts, alerts, patient details */}
//         <main className="col-span-3 space-y-4">
//           {/* Header */}
//           <section className="medi-card">
//             <div className="flex items-center justify-between">
//               <div>
//                 <div className="medi-title">
//                   {selected
//                     ? `Monitoring: ${selectedName}`
//                     : 'Select a patient to start monitoring'}
//                 </div>
//                 <div className="medi-subtitle">
//                   Live wearable stream · Threshold + ML anomaly detection
//                 </div>
//               </div>
//               <div className="text-xs text-slate-400">
//                 Showing latest{' '}
//                 <span className="font-semibold text-slate-100">alerts</span>
//               </div>
//             </div>
//           </section>

//           {/* Live chart + Alerts */}
//           <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="medi-card min-h-[260px]">
//               <div className="flex items-center justify-between mb-2">
//                 <div className="medi-title text-sm">Live trends</div>
//                 <span className="medi-badge text-[11px]">Realtime</span>
//               </div>
//               <LiveChart readings={readings} />
//             </div>

//             <div className="medi-card max-h-[320px] overflow-y-auto">
//               <div className="flex items-center justify-between mb-2">
//                 <div className="medi-title text-sm">Alerts</div>
//                 <div className="text-[11px] text-slate-400">
//                   Showing latest {alerts.length} alerts
//                 </div>
//               </div>
//               {alerts.length === 0 && (
//                 <div className="text-xs text-slate-500">
//                   No alerts yet for connected patients.
//                 </div>
//               )}
//               <div className="space-y-2">
//                 {alerts.map(a => (
//                   <div
//                     key={a.id}
//                     className={
//                       'px-3 py-2 rounded-xl text-xs border ' +
//                       (a.severity === 'critical'
//                         ? 'bg-medired/30 border-medired/70'
//                         : 'bg-mediyellow/20 border-mediyellow/60')
//                     }
//                   >
//                     <div className="font-semibold text-slate-50 mb-0.5">
//                       {a.message}
//                     </div>
//                     <div className="text-[11px] text-slate-300">
//                       Patient: {a.patient_id}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </section>

//           {/* Patient info & emergency contacts */}
//           <section className="medi-card">
//             <div className="medi-title text-sm mb-1">
//               Patient info & emergency contacts
//             </div>
//             {!selected && (
//               <p className="text-xs text-slate-500">
//                 Select a patient from the left to view their name, email, and
//                 emergency contact numbers.
//               </p>
//             )}

//             {selected && (
//               <div className="space-y-3 text-sm">
//                 {/* basic info */}
//                 <div className="flex flex-wrap gap-4 text-xs text-slate-300">
//                   <div>
//                     <span className="text-slate-500 mr-1">Name:</span>
//                     <span className="font-semibold text-slate-100">
//                       {selectedName}
//                     </span>
//                   </div>
//                   {selected.user?.email && (
//                     <div>
//                       <span className="text-slate-500 mr-1">Email:</span>
//                       <span className="font-mono text-slate-100">
//                         {selected.user.email}
//                       </span>
//                     </div>
//                   )}
//                   <div>
//                     <span className="text-slate-500 mr-1">Patient ID:</span>
//                     <span className="font-semibold text-slate-100">
//                       {selected.id}
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-slate-500 mr-1">User ID:</span>
//                     <span className="font-semibold text-slate-100">
//                       {selected.user_id}
//                     </span>
//                   </div>
//                 </div>

//                 {/* contacts */}
//                 <div className="border-t border-slate-800/70 pt-3 space-y-2">
//                   {selectedContacts.length === 0 && (
//                     <div className="text-xs text-slate-500">
//                       No emergency contacts saved by this patient yet.
//                     </div>
//                   )}

//                   {selectedContacts.map((num, idx) => (
//                     <div
//                       key={idx}
//                       className="flex items-center gap-3 text-xs bg-slate-900/80 border border-slate-700/70 rounded-xl px-3 py-2"
//                     >
//                       <div className="text-slate-400 w-40">
//                         Emergency contact {idx + 1}
//                       </div>
//                       <div className="flex-1 font-mono text-slate-50">
//                         {num}
//                       </div>
//                       <a
//                         href={`tel:${num}`}
//                         className="text-[11px] px-3 py-1 rounded-full border border-emerald-400/70 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 transition"
//                       >
//                         Call
//                       </a>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </section>
//         </main>
//       </div>

//       {/* bottom-right popup for latest critical alert */}
//       <AlertPopup alerts={alerts} />
//     </div>
//   )
// }
// frontend/src/pages/DoctorDashboard.jsx
import React, { useEffect, useState } from 'react'
import axios from 'axios'
import LiveChart from '../components/LiveChart'
import AlertPopup from '../components/AlertPopup'
import NavBar from '../components/NavBar'
import AlertTimer from '../components/AlertTimer'
import PatientMap from '../components/PatientMap'


export default function DoctorDashboard() {
  const token = localStorage.getItem('mw_token')
  const [patients, setPatients] = useState([])
  const [selected, setSelected] = useState(null)
  const [readings, setReadings] = useState([])
  const [alerts, setAlerts] = useState([])
  const [notes, setNotes] = useState([])
const [newNote, setNewNote] = useState('')


  // Load patients for this doctor (includes contacts; backend can later include user info)
  useEffect(() => {
    if (!token) return
    axios
      .get('http://localhost:8000/patients', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(r => setPatients(r.data))
      .catch(err => {
        console.error('Failed to load patients', err)
      })
  }, [token])



  // ---------- Load doctor notes when patient selected ----------
useEffect(() => {
  if (!selected || !token) return

  axios
    .get(`http://localhost:8000/patients/${selected.id}/notes`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => setNotes(res.data))
    .catch(() => setNotes([]))
}, [selected])

// ---------- Save doctor note ----------
const saveNote = async () => {
  if (!newNote.trim() || !selected) return

  await axios.post(
    `http://localhost:8000/patients/${selected.id}/notes`,
    { note: newNote },
    { headers: { Authorization: `Bearer ${token}` } }
  )

  setNewNote('')

  const res = await axios.get(
    `http://localhost:8000/patients/${selected.id}/notes`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  setNotes(res.data)
}

// ---------- Acknowledge alert ----------
const acknowledgeAlert = async (alertId) => {
  await axios.post(
    `http://localhost:8000/alerts/${alertId}/ack`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  )
  setAlerts(a => a.filter(x => x.id !== alertId))
}



  // Live WebSocket stream (readings + alerts)
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws')

    ws.onopen = () => console.log('WS connected (doctor)')

    ws.onmessage = e => {
      try {
        const d = JSON.parse(e.data)
        if (d.type === 'reading') {
          // if a patient is selected, keep only that patient’s readings
          if (!selected || d.reading.patient_id === selected.id) {
            setReadings(r => [d.reading, ...r].slice(0, 200))
          }
        } else if (d.type === 'alert') {
          setAlerts(a => [d.alert, ...a].slice(0, 200))
        }
      } catch (err) {
        console.error('WS parse error', err)
      }
    }

    ws.onerror = err => console.error('WS error', err)

    return () => ws.close()
  }, [selected])

  const handleSelectPatient = p => {
    setSelected(p)
    setReadings([]) // clear chart when changing patient
  }

  // latest critical alert (for Emergency box)
  const latestCritical = alerts.find(a => a.severity === 'critical') || null

  // Name display (if backend later includes user object, it will pick that up)
  const selectedName =
    selected?.user?.full_name ||
    selected?.user?.username ||
    (selected ? `Patient ${selected.id}` : '')

  const selectedContacts = selected?.emergency_contacts || []

  // ---------- Emergency: open nearest hospitals in Google Maps ----------
  const openNearestHospitals = () => {
    if (!navigator.geolocation) {
      // fallback: generic "hospitals near me"
      window.open('https://www.google.com/maps/search/hospitals+near+me', '_blank')
      return
    }

    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords
        // This opens Google Maps centered near the current location
        const url = `https://www.google.com/maps/search/hospitals/@${latitude},${longitude},15z`
        window.open(url, '_blank')
      },
      err => {
        console.warn('Geolocation error, falling back to generic search', err)
        window.open('https://www.google.com/maps/search/hospitals+near+me', '_blank')
      }
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar role="Doctor" />

      <div className="max-w-6xl mx-auto flex-1 p-4 grid grid-cols-4 gap-4">
        {/* LEFT: patient list */}
        <aside className="col-span-1 rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3 flex flex-col">
          <div className="text-sm font-semibold mb-3">Patients</div>
          {patients.length === 0 && (
            <div className="text-xs text-slate-500">
              No patients assigned yet.
            </div>
          )}
          <div className="space-y-2 overflow-y-auto">
            {patients.map(p => {
              const contactCount = (p.emergency_contacts || []).length
              const isActive = selected?.id === p.id
              const name =
                p.user?.full_name || p.user?.username || `Patient ${p.id}`
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPatient(p)}
                  className={
                    'w-full text-left px-3 py-2 rounded-xl border text-sm transition ' +
                    (isActive
                      ? 'bg-sky-500/10 border-sky-400 text-slate-50'
                      : 'bg-slate-900/70 border-slate-700/70 text-slate-200 hover:bg-slate-800')
                  }
                >
                  <div className="font-medium">{name}</div>
                  <div className="text-[11px] text-slate-400">
                    ID: {p.id} •{' '}
                    {contactCount === 0
                      ? 'no emergency contacts'
                      : contactCount === 1
                      ? '1 emergency contact'
                      : `${contactCount} emergency contacts`}
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        {/* RIGHT: charts, alerts, patient details + emergency */}
        <main className="col-span-3 space-y-4">
          {/* Header + Emergency button */}
          <section className="medi-card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="medi-title">
                  {selected
                    ? `Monitoring: ${selectedName}`
                    : 'Select a patient to start monitoring'}
                </div>
                <div className="medi-subtitle">
                  Live wearable stream · Threshold + ML anomaly detection
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-xs text-slate-400">
                  Showing latest{' '}
                  <span className="font-semibold text-slate-100">alerts</span>
                </div>
                <button
                  type="button"
                  onClick={openNearestHospitals}
                  className="text-xs px-3 py-1.5 rounded-full bg-red-500/90 hover:bg-red-400 text-slate-950 font-semibold border border-red-300/80 shadow-sm"
                >
                  🚑 Emergency: Nearest hospitals
                </button>
              </div>
            </div>
          </section>

          {/* Live chart + Alerts */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="medi-card min-h-[260px]">
              <div className="flex items-center justify-between mb-2">
                <div className="medi-title text-sm">Live trends</div>
                <span className="medi-badge text-[11px]">Realtime</span>
              </div>
              <LiveChart readings={readings} />
            </div>

            <div className="medi-card max-h-[320px] overflow-y-auto">
              <div className="flex items-center justify-between mb-2">
                <div className="medi-title text-sm">Alerts</div>
                <div className="text-[11px] text-slate-400">
                  Showing latest {alerts.length} alerts
                </div>
              </div>
              {alerts.length === 0 && (
                <div className="text-xs text-slate-500">
                  No alerts yet for connected patients.
                </div>
              )}
              <div className="space-y-2">
  {alerts.map(a => (
  <div
    key={a.id}
    className={
      'px-3 py-2 rounded-xl text-xs border ' +
      (a.severity === 'critical'
        ? 'bg-medired/30 border-medired/70'
        : 'bg-mediyellow/20 border-mediyellow/60')
    }
  >
    <div className="font-semibold text-slate-50 mb-0.5">
      {a.message}
    </div>

    <div className="text-[11px] text-slate-300">
      Patient: {a.patient_id}
    </div>

    {/* ⏳ TIMER (THIS WAS MISSING) */}
    {a.severity === 'critical' && <AlertTimer startSeconds={180} />}

    {/* ✅ ACK BUTTON */}
    <button
      onClick={() => acknowledgeAlert(a.id)}
      className="mt-2 px-2 py-1 rounded bg-emerald-500 text-[10px] text-slate-950"
    >
      Acknowledge
    </button>
  </div>
))}


              </div>
            </div>
          </section>

          {/* Patient info & emergency contacts + latest critical alert */}


          {/* ---------- Doctor Notes ---------- */}
<section className="medi-card">
  <div className="medi-title text-sm mb-2">Doctor Notes</div>

  {!selected && (
    <div className="text-xs text-slate-500">
      Select a patient to add/view notes.
    </div>
  )}

  {selected && (
    <>
      {/* Add note */}
      <textarea
        rows={3}
        value={newNote}
        onChange={e => setNewNote(e.target.value)}
        placeholder="Write clinical notes..."
        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs"
      />

      <button
        onClick={saveNote}
        className="mt-2 px-3 py-1 rounded bg-sky-500 text-slate-950 text-xs"
      >
        Save Note
      </button>

      {/* Notes list */}
      <div className="mt-3 space-y-2">
        {notes.length === 0 && (
          <div className="text-xs text-slate-500">
            No notes added yet.
          </div>
        )}

        {notes.map(n => (
          <div
            key={n.id}
            className="bg-slate-900/80 border border-slate-700 rounded-xl p-2 text-xs"
          >
            <div>{n.note}</div>
            <div className="text-[10px] text-slate-400 mt-1">
              {new Date(n.created_at).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </>
  )}
</section>
{/* ---------- Patient Live Location ---------- */}
<section className="medi-card">
  <div className="medi-title text-sm mb-2">
    Patient Live Location
  </div>

  {!selected && (
    <div className="text-xs text-slate-500">
      Select a patient to view live location.
    </div>
  )}

  {selected && (
    <PatientMap
      lat={selected.lat}
      lng={selected.lng}
    />
  )}
</section>


          <section className="medi-card">
            <div className="medi-title text-sm mb-1">
              Patient info, emergency contacts & latest critical alert
            </div>
            {!selected && (
              <p className="text-xs text-slate-500">
                Select a patient from the left to view their name and emergency
                contact numbers. Use the Emergency button above to quickly open
                nearby hospitals in Google Maps.
              </p>
            )}

            {selected && (
              <div className="space-y-3 text-sm">
                {/* basic info */}
                <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500 mr-1">Name:</span>
                    <span className="font-semibold text-slate-100">
                      {selectedName}
                    </span>
                  </div>
                  {selected.user?.email && (
                    <div>
                      <span className="text-slate-500 mr-1">Email:</span>
                      <span className="font-mono text-slate-100">
                        {selected.user.email}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-500 mr-1">Patient ID:</span>
                    <span className="font-semibold text-slate-100">
                      {selected.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 mr-1">User ID:</span>
                    <span className="font-semibold text-slate-100">
                      {selected.user_id}
                    </span>
                  </div>
                </div>

                {/* latest critical alert summary */}
                <div className="border-t border-slate-800/70 pt-3">
                  <div className="text-[11px] text-slate-400 mb-1">
                    Latest critical alert for this patient
                  </div>
                  {!latestCritical && (
                    <div className="text-xs text-slate-500">
                      No critical alerts yet in this session.
                    </div>
                  )}
                  {latestCritical && (
                    <div className="px-3 py-2 rounded-xl text-xs border bg-medired/20 border-medired/70">
                      <div className="font-semibold text-slate-50 mb-0.5">
                        {latestCritical.message}
                      </div>
                      <div className="text-[11px] text-slate-300">
                        Patient: {latestCritical.patient_id}
                      </div>
                    </div>
                  )}
                </div>

                {/* contacts */}
                <div className="border-t border-slate-800/70 pt-3 space-y-2">
                  {selectedContacts.length === 0 && (
                    <div className="text-xs text-slate-500">
                      No emergency contacts saved by this patient yet.
                    </div>
                  )}

                  {selectedContacts.map((num, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 text-xs bg-slate-900/80 border border-slate-700/70 rounded-xl px-3 py-2"
                    >
                      <div className="text-slate-400 w-40">
                        Emergency contact {idx + 1}
                      </div>
                      <div className="flex-1 font-mono text-slate-50">
                        {num}
                      </div>
                      <a
                        href={`tel:${num}`}
                        className="text-[11px] px-3 py-1 rounded-full border border-emerald-400/70 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 transition"
                      >
                        Call
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* bottom-right popup for latest critical alert */}
      <AlertPopup alerts={alerts} />
    </div>
  )
}
