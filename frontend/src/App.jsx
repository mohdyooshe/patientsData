import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import AddFollowUpModal from './components/AddFollowUpModal'
import AddPatientModal from './components/AddPatientModal'
import Header from './components/Header'
import Home from './components/Home'
import PatientProfile from './components/PatientProfile'
import { INITIAL_PATIENTS } from './data/samplePatients'
import {
  filterPatients,
  generatePatientId,
  getTodayDateString,
} from './utils/patientUtils'

export default function App() {
  const [patients, setPatients] = useState(INITIAL_PATIENTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPatientId, setSelectedPatientId] = useState(null)

  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false)

  const [notification, setNotification] = useState(null)

  const navigateToHome = useCallback(
    (pushHistory = true) => {
      if (selectedPatientId === null) return
      setSelectedPatientId(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      if (pushHistory) {
        window.history.pushState({ view: 'home', patientId: null }, '')
      }
    },
    [selectedPatientId]
  )

  const navigateToPatient = useCallback(
    (patientId, pushHistory = true) => {
      window.scrollTo({ top: 0 })
      if (patientId === selectedPatientId) return
      setSelectedPatientId(patientId)
      if (pushHistory) {
        window.history.pushState({ view: 'profile', patientId }, '')
      }
    },
    [selectedPatientId]
  )

  useEffect(() => {
    if (!window.history.state?.view) {
      window.history.replaceState({ view: 'home', patientId: null }, '')
    }

    const handlePopState = (event) => {
      const nextPatientId = event.state?.patientId || null
      setIsPatientModalOpen(false)
      setEditingPatient(null)
      setIsFollowUpModalOpen(false)
      setSelectedPatientId(nextPatientId)
      window.scrollTo({ top: 0 })
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!selectedPatientId || isPatientModalOpen || isFollowUpModalOpen) return

    const handleKeyDown = (event) => {
      if (event.defaultPrevented) return

      if (event.altKey && event.key === 'ArrowLeft') {
        event.preventDefault()
        navigateToHome()
        return
      }

      if (event.key === 'Escape') {
        const tag = event.target?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        navigateToHome()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedPatientId, isPatientModalOpen, isFollowUpModalOpen, navigateToHome])

  useEffect(() => {
    if (!notification) return
    const timer = setTimeout(() => {
      setNotification(null)
    }, 4500)
    return () => clearTimeout(timer)
  }, [notification])

  const showNotification = (type, message) => {
    setNotification({ id: Date.now(), type, message })
  }

  const filteredPatients = useMemo(
    () => filterPatients(patients, searchQuery),
    [patients, searchQuery]
  )

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  )

  const nextGeneratedId = useMemo(
    () => generatePatientId(patients),
    [patients]
  )

  const handleOpenAddPatient = () => {
    setEditingPatient(null)
    setIsPatientModalOpen(true)
  }

  const handleOpenEditPatient = () => {
    if (!selectedPatient) return
    setEditingPatient(selectedPatient)
    setIsPatientModalOpen(true)
  }

  const handleSavePatient = (patientFields) => {
    if (editingPatient) {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === editingPatient.id ? { ...p, ...patientFields } : p
        )
      )
      setIsPatientModalOpen(false)
      setEditingPatient(null)
      showNotification('success', `Updated record for ${patientFields.fullName}.`)
      return
    }

    const newPatient = {
      id: generatePatientId(patients),
      ...patientFields,
      registrationDate: getTodayDateString(),
      followUps: [],
    }

    setPatients((prev) => [newPatient, ...prev])
    setSearchQuery('')
    setIsPatientModalOpen(false)
    showNotification(
      'success',
      `Patient ${newPatient.fullName} (${newPatient.id}) added successfully.`
    )
  }

  const handleSaveFollowUp = (newFollowUp) => {
    if (!selectedPatient) return

    setPatients((prev) =>
      prev.map((patient) =>
        patient.id === selectedPatient.id
          ? {
              ...patient,
              followUps: [newFollowUp, ...patient.followUps],
            }
          : patient
      )
    )

    setIsFollowUpModalOpen(false)
    showNotification(
      'success',
      `Follow-up saved for ${selectedPatient.fullName}.`
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        isProfileView={Boolean(selectedPatient)}
        patients={patients}
        activePatientId={selectedPatient?.id || null}
        onNavigateHome={() => navigateToHome()}
        onSelectPatient={(id) => navigateToPatient(id)}
      />

      {notification && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] max-w-sm"
        >
          <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
              notification.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {notification.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            )}
            <p className="text-sm font-medium">{notification.message}</p>
            <button
              type="button"
              onClick={() => setNotification(null)}
              aria-label="Dismiss notification"
              className="ml-2 rounded-md p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {selectedPatient ? (
        <PatientProfile
          patient={selectedPatient}
          onBack={() => navigateToHome()}
          onEditPatient={handleOpenEditPatient}
          onOpenAddFollowUp={() => setIsFollowUpModalOpen(true)}
        />
      ) : (
        <Home
          patients={filteredPatients}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClearSearch={() => setSearchQuery('')}
          onSelectPatient={(id) => navigateToPatient(id)}
          onOpenAddPatient={handleOpenAddPatient}
        />
      )}

      {isPatientModalOpen && (
        <AddPatientModal
          key={editingPatient ? editingPatient.id : 'new-patient'}
          initialPatient={editingPatient}
          nextGeneratedId={nextGeneratedId}
          onClose={() => {
            setIsPatientModalOpen(false)
            setEditingPatient(null)
          }}
          onSave={handleSavePatient}
          onValidationError={(msg) => showNotification('error', msg)}
        />
      )}

      {isFollowUpModalOpen && selectedPatient && (
        <AddFollowUpModal
          key={selectedPatient.id}
          patientName={selectedPatient.fullName}
          patientId={selectedPatient.id}
          onClose={() => setIsFollowUpModalOpen(false)}
          onSave={handleSaveFollowUp}
          onValidationError={(msg) => showNotification('error', msg)}
        />
      )}
    </div>
  )
}
