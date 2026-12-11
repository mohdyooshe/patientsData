import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Search, Stethoscope, User, X } from 'lucide-react'
import { CLINIC_INFO } from '../data/samplePatients'
import { filterPatients } from '../utils/patientUtils'

export default function Header({
  isProfileView,
  patients = [],
  activePatientId = null,
  onNavigateHome,
  onSelectPatient,
}) {
  const [quickQuery, setQuickQuery] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const searchContainerRef = useRef(null)
  const inputRef = useRef(null)

  const quickResults = useMemo(
    () => filterPatients(patients, quickQuery).slice(0, 6),
    [patients, quickQuery]
  )

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (patientId) => {
    setQuickQuery('')
    setIsDropdownOpen(false)
    inputRef.current?.blur()
    onSelectPatient?.(patientId)
  }

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (isDropdownOpen || quickQuery) {
        e.preventDefault()
        e.stopPropagation()
        setIsDropdownOpen(false)
        setQuickQuery('')
        inputRef.current?.blur()
      }
      return
    }

    if (e.key === 'Enter' && quickResults.length > 0 && quickQuery.trim()) {
      e.preventDefault()
      handleSelect(quickResults[0].id)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onNavigateHome}
          title={isProfileView ? 'Return to Patient Search' : undefined}
          className={`flex items-center gap-3 text-left focus:outline-none ${
            isProfileView ? 'cursor-pointer group' : 'cursor-default'
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-blue-700 sm:text-lg">
              {CLINIC_INFO.name}
            </h1>
            <p className="text-xs text-slate-500">{CLINIC_INFO.subtitle}</p>
          </div>
        </button>

        {isProfileView ? (
          <div className="flex w-full items-center gap-2 sm:w-auto sm:flex-1 sm:justify-end">
            <div ref={searchContainerRef} className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={quickQuery}
                onFocus={() => setIsDropdownOpen(true)}
                onChange={(e) => {
                  setQuickQuery(e.target.value)
                  setIsDropdownOpen(true)
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Switch patient (name, ID, mobile)..."
                aria-label="Quick switch patient"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
              {quickQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setQuickQuery('')
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear quick search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {isDropdownOpen && (
                <div className="absolute right-0 left-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  {quickResults.length === 0 ? (
                    <div className="px-4 py-3 text-center text-xs text-slate-500">
                      No matching patients found
                    </div>
                  ) : (
                    <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                      {quickResults.map((patient) => {
                        const isCurrent = patient.id === activePatientId
                        return (
                          <li key={patient.id}>
                            <button
                              type="button"
                              onClick={() => handleSelect(patient.id)}
                              className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-blue-50/60 ${
                                isCurrent ? 'bg-blue-50/40' : ''
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                  <User className="h-3.5 w-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-slate-900">
                                    {patient.fullName}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {patient.id} • {patient.mobile}
                                  </p>
                                </div>
                              </div>
                              {isCurrent ? (
                                <span className="shrink-0 rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                                  Viewing
                                </span>
                              ) : (
                                <span className="shrink-0 text-xs text-slate-400">
                                  {patient.age}y
                                </span>
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onNavigateHome}
              title="Back to Patient Search (Esc or Alt + ←)"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Patients</span>
            </button>
          </div>
        ) : (
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate-800">{CLINIC_INFO.doctorName}</p>
            <p className="text-xs text-slate-500">Patient Records</p>
          </div>
        )}
      </div>
    </header>
  )
}
