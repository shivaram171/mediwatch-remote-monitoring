import { useEffect, useRef } from 'react'

export default function PatientMap({ lat, lng }) {
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!lat || !lng) return
    if (!window.google) return

    const position = {
      lat: Number(lat),
      lng: Number(lng)
    }

    // Create map once
    if (!mapRef.current) {
      mapRef.current = new window.google.maps.Map(containerRef.current, {
        center: position,
        zoom: 15,
        mapTypeId: 'roadmap',
      })

      markerRef.current = new window.google.maps.Marker({
        position,
        map: mapRef.current,
        title: 'Patient live location',
      })
    } else {
      // Update position
      markerRef.current.setPosition(position)
      mapRef.current.setCenter(position)
    }
  }, [lat, lng])

  if (!lat || !lng) {
    return (
      <div className="text-xs text-slate-500">
        Patient live location not available yet.
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-64 rounded-xl border border-slate-700"
    />
  )
}
