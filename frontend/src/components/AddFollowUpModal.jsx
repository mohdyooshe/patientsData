import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { getTodayDateString } from '../utils/patientUtils'
import PrescriptionForm from './PrescriptionForm'

function createEmptyMedicine() {
  return {
    id: `MED-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  }
}

function createInitialFormState() {
  return {
    visitDate: getTodayDateString(),
    symptoms: '',
    diagnosis: '',
    examinationNotes: '',
    testsAdvised: '',
    doctorsNotes: '',
    nextFollowUpDate: '',
  }
}

export default function AddFollowUpModal({
  patientName,
  patientId,
  onClose,
  onSave,
  onValidationError,
}) {
  const [form, setForm] = useState(createInitialFormState)
  const [medicines, setMedicines] = useState(() => [createEmptyMedicine()])
  const [errors, setErrors] = useState({})
  const [medicineErrors, setMedicineErrors] = useState({})

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleAddMedicine = () => {
    setMedicines((prev) => [...prev, createEmptyMedicine()])
  }

  const handleUpdateMedicine = (medId, field, value) => {
    setMedicines((prev) =>
      prev.map((med) => (med.id === medId ? { ...med, [field]: value } : med))
    )
    if (field === 'name' && medicineErrors[medId]) {
      setMedicineErrors((prev) => {
        const next = { ...prev }
        delete next[medId]
        return next
      })
    }
  }

  const handleRemoveMedicine = (medId) => {
    setMedicines((prev) => prev.filter((med) => med.id !== medId))
    setMedicineErrors((prev) => {
      const next = { ...prev }
      delete next[medId]
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = {}
    const newMedErrors = {}

    if (!form.visitDate) {
      newErrors.visitDate = 'Visit date is required.'
    }
    if (!form.symptoms.trim()) {
      newErrors.symptoms = 'Please enter symptoms or complaints.'
    }
    if (!form.diagnosis.trim()) {
      newErrors.diagnosis = 'Please enter a diagnosis.'
    }

    // Ignore completely blank medicine rows, but require medicine name if other fields were filled
    const cleanedMedicines = []
    medicines.forEach((med) => {
      const hasName = med.name.trim().length > 0
      const hasOtherDetails =
        med.dosage.trim() ||
        med.frequency.trim() ||
        med.duration.trim() ||
        med.instructions.trim()

      if (!hasName && hasOtherDetails) {
        newMedErrors[med.id] = 'Medicine name is required.'
      } else if (hasName) {
        cleanedMedicines.push({
          id: med.id,
          name: med.name.trim(),
          dosage: med.dosage.trim() || 'As directed',
          frequency: med.frequency.trim() || 'As directed',
          duration: med.duration.trim() || 'As directed',
          instructions: med.instructions.trim(),
        })
      }
    })

    if (Object.keys(newErrors).length > 0 || Object.keys(newMedErrors).length > 0) {
      setErrors(newErrors)
      setMedicineErrors(newMedErrors)
      onValidationError?.('Please complete the required follow-up fields.')
      return
    }

    onSave({
      id: `FU-${Date.now()}`,
      visitDate: form.visitDate,
      symptoms: form.symptoms.trim(),
      diagnosis: form.diagnosis.trim(),
      examinationNotes: form.examinationNotes.trim(),
      testsAdvised: form.testsAdvised.trim(),
      prescription: cleanedMedicines,
      doctorsNotes: form.doctorsNotes.trim(),
      nextFollowUpDate: form.nextFollowUpDate,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="followup-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="followup-modal-title" className="text-lg font-semibold text-slate-900">
              Add Follow-up Visit
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {patientName} <span className="text-slate-400">•</span>{' '}
              <span className="font-medium text-slate-700">{patientId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Visit Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.visitDate}
                onChange={(e) => handleFieldChange('visitDate', e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-4 ${
                  errors.visitDate
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-50'
                    : 'border-slate-200 focus:border-blue-500 focus:ring-blue-50'
                }`}
              />
              {errors.visitDate && (
                <p className="mt-1 text-xs text-red-600">{errors.visitDate}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Next Follow-up Date
              </label>
              <input
                type="date"
                value={form.nextFollowUpDate}
                onChange={(e) => handleFieldChange('nextFollowUpDate', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Symptoms / Complaints <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                value={form.symptoms}
                onChange={(e) => handleFieldChange('symptoms', e.target.value)}
                placeholder="Chief complaints, duration, severity..."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-4 ${
                  errors.symptoms
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-50'
                    : 'border-slate-200 focus:border-blue-500 focus:ring-blue-50'
                }`}
              />
              {errors.symptoms && (
                <p className="mt-1 text-xs text-red-600">{errors.symptoms}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Diagnosis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.diagnosis}
                onChange={(e) => handleFieldChange('diagnosis', e.target.value)}
                placeholder="Primary clinical impression or confirmed diagnosis"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-4 ${
                  errors.diagnosis
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-50'
                    : 'border-slate-200 focus:border-blue-500 focus:ring-blue-50'
                }`}
              />
              {errors.diagnosis && (
                <p className="mt-1 text-xs text-red-600">{errors.diagnosis}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Clinical Examination
              </label>
              <textarea
                rows={2}
                value={form.examinationNotes}
                onChange={(e) => handleFieldChange('examinationNotes', e.target.value)}
                placeholder="Vitals (BP, HR, Temp, SpO2) and physical examination findings..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Tests Advised
              </label>
              <input
                type="text"
                value={form.testsAdvised}
                onChange={(e) => handleFieldChange('testsAdvised', e.target.value)}
                placeholder="Lab panels, imaging, or monitoring instructions..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>

          <PrescriptionForm
            medicines={medicines}
            onAddMedicine={handleAddMedicine}
            onUpdateMedicine={handleUpdateMedicine}
            onRemoveMedicine={handleRemoveMedicine}
            medicineErrors={medicineErrors}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Doctor&apos;s Notes
            </label>
            <textarea
              rows={2}
              value={form.doctorsNotes}
              onChange={(e) => handleFieldChange('doctorsNotes', e.target.value)}
              placeholder="Diet, lifestyle advice, red-flag precautions, or follow-up plan..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
            >
              Save Follow-up
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
