import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  calculateAgeFromDob,
  isFutureDateString,
  sanitizeFullNameInput,
} from '../utils/patientUtils'
import DateOfBirthInput from './DateOfBirthInput'

const MAX_NAME_LENGTH = 40
const MOBILE_DIGIT_LENGTH = 10

const EMPTY_FORM = {
  fullName: '',
  dob: '',
  age: '',
  gender: 'Female',
  mobile: '',
  address: '',
  medicalHistory: '',
  knownAllergies: '',
}

export default function AddPatientModal({
  initialPatient = null,
  nextGeneratedId,
  onClose,
  onSave,
  onValidationError,
}) {
  const isEditing = Boolean(initialPatient)

  const [form, setForm] = useState(() =>
    initialPatient
      ? {
          fullName: sanitizeFullNameInput(initialPatient.fullName || '', MAX_NAME_LENGTH),
          dob: initialPatient.dob || '',
          age: initialPatient.dob
            ? calculateAgeFromDob(initialPatient.dob) ||
              (initialPatient.age !== undefined ? String(initialPatient.age) : '')
            : initialPatient.age !== undefined
              ? String(initialPatient.age)
              : '',
          gender: initialPatient.gender || 'Female',
          mobile: String(initialPatient.mobile || '').replace(/\D/g, '').slice(0, MOBILE_DIGIT_LENGTH),
          address: initialPatient.address || '',
          medicalHistory: initialPatient.medicalHistory || '',
          knownAllergies: initialPatient.knownAllergies || '',
        }
      : EMPTY_FORM
  )
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleFullNameChange = (rawValue) => {
    const sanitized = sanitizeFullNameInput(rawValue, MAX_NAME_LENGTH)
    setForm((prev) => ({ ...prev, fullName: sanitized }))
    if (errors.fullName) {
      setErrors((prev) => ({ ...prev, fullName: '' }))
    }
  }

  const handleDobChange = (dobValue) => {
    const computedAge = calculateAgeFromDob(dobValue)
    setForm((prev) => ({
      ...prev,
      dob: dobValue,
      age: computedAge,
    }))
    setErrors((prev) => ({
      ...prev,
      dob: dobValue && isFutureDateString(dobValue) ? 'Date of birth cannot be in the future.' : '',
      age: computedAge !== '' ? '' : prev.age,
    }))
  }

  const handleMobileChange = (rawValue) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, MOBILE_DIGIT_LENGTH)
    setForm((prev) => ({ ...prev, mobile: digitsOnly }))
    if (errors.mobile) {
      setErrors((prev) => ({ ...prev, mobile: '' }))
    }
  }

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const validate = () => {
    const newErrors = {}
    const trimmedName = form.fullName.trim()
    if (!trimmedName) {
      newErrors.fullName = 'Full name is required (alphabets only).'
    } else if (trimmedName.length > MAX_NAME_LENGTH) {
      newErrors.fullName = `Full name cannot exceed ${MAX_NAME_LENGTH} characters.`
    }

    if (!form.dob) {
      newErrors.dob = 'Please enter a valid date of birth (DD/MM/YYYY).'
    } else if (isFutureDateString(form.dob)) {
      newErrors.dob = 'Date of birth cannot be in the future.'
    }

    const numericAge = Number(form.age)
    if (form.age === '' || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      newErrors.age = 'Age is auto-calculated from a valid date of birth (0–130).'
    }

    if (form.mobile.length !== MOBILE_DIGIT_LENGTH) {
      newErrors.mobile = `Mobile number must be exactly ${MOBILE_DIGIT_LENGTH} digits.`
    }
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      onValidationError?.('Please fix the highlighted fields before saving.')
      return
    }

    onSave({
      fullName: form.fullName.trim(),
      dob: form.dob,
      age: Number(form.age),
      gender: form.gender,
      mobile: form.mobile,
      address: form.address.trim(),
      medicalHistory: form.medicalHistory.trim() || 'None reported',
      knownAllergies: form.knownAllergies.trim() || 'None known',
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="patient-modal-title" className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Patient Details' : 'Add New Patient'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Patient ID:{' '}
              <span className="font-semibold text-slate-700">
                {isEditing ? initialPatient.id : nextGeneratedId}
              </span>
              {!isEditing && ' (auto-generated)'}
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
            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-slate-400">
                  {form.fullName.length}/{MAX_NAME_LENGTH}
                </span>
              </div>
              <input
                type="text"
                maxLength={MAX_NAME_LENGTH}
                value={form.fullName}
                onChange={(e) => handleFullNameChange(e.target.value)}
                placeholder="e.g., Aarav Mehta (alphabets only)"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-4 ${
                  errors.fullName
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-50'
                    : 'border-slate-200 focus:border-blue-500 focus:ring-blue-50'
                }`}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  Date of Birth <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-slate-400">DD / MM / YYYY</span>
              </div>
              <DateOfBirthInput
                value={form.dob}
                onChange={handleDobChange}
                hasError={Boolean(errors.dob)}
              />
              {errors.dob && (
                <p className="mt-1 text-xs text-red-600">{errors.dob}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-700">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] font-medium text-blue-600">
                    Auto
                  </span>
                </div>
                <input
                  type="text"
                  readOnly
                  value={form.age !== '' ? `${form.age} yrs` : ''}
                  placeholder="From DOB"
                  className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none ${
                    errors.age ? 'border-red-300' : 'border-slate-200'
                  }`}
                />
                {errors.age && (
                  <p className="mt-1 text-xs text-red-600">{errors.age}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Gender
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => handleFieldChange('gender', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-slate-400">
                  {form.mobile.length}/{MOBILE_DIGIT_LENGTH} digits
                </span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={MOBILE_DIGIT_LENGTH}
                value={form.mobile}
                onChange={(e) => handleMobileChange(e.target.value)}
                placeholder="10-digit mobile number"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tracking-wide text-slate-900 focus:outline-none focus:ring-4 ${
                  errors.mobile
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-50'
                    : 'border-slate-200 focus:border-blue-500 focus:ring-blue-50'
                }`}
              />
              {errors.mobile && (
                <p className="mt-1 text-xs text-red-600">{errors.mobile}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Known Allergies
              </label>
              <input
                type="text"
                value={form.knownAllergies}
                onChange={(e) => handleFieldChange('knownAllergies', e.target.value)}
                placeholder="e.g., Penicillin, Sulfa drugs, or None known"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                placeholder="Street, apartment, city"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Medical History
              </label>
              <textarea
                rows={3}
                value={form.medicalHistory}
                onChange={(e) => handleFieldChange('medicalHistory', e.target.value)}
                placeholder="Chronic conditions, past surgeries, ongoing treatments..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
              />
            </div>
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
              {isEditing ? 'Save Changes' : 'Save Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
