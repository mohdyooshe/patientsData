import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  MapPin,
  Pencil,
  Phone,
  Plus,
} from 'lucide-react'
import { formatDisplayDate } from '../utils/patientUtils'
import FollowUpHistory from './FollowUpHistory'

export default function PatientProfile({
  patient,
  onBack,
  onEditPatient,
  onOpenAddFollowUp,
}) {
  const hasAllergy =
    patient.knownAllergies &&
    patient.knownAllergies.toLowerCase() !== 'none' &&
    patient.knownAllergies.toLowerCase() !== 'none known'

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6 sm:py-9">
      <div className="mb-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Search
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {patient.fullName}
              </h2>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
                {patient.id}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
              <span>
                {patient.age} years <span className="text-slate-300">•</span> {patient.gender}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {patient.mobile}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Registered {formatDisplayDate(patient.registrationDate)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onEditPatient}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900"
          >
            <Pencil className="h-4 w-4 text-slate-500" />
            Edit Patient Details
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Address
            </p>
            <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed text-slate-800">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>{patient.address || 'Not provided'}</span>
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Medical History
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {patient.medicalHistory || 'None reported'}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Known Allergies
            </p>
            {hasAllergy ? (
              <div className="mt-1.5 inline-flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{patient.knownAllergies}</span>
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-slate-700">
                {patient.knownAllergies || 'None known'}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Follow-up History
            </h3>
            <p className="text-sm text-slate-500">
              {patient.followUps.length}{' '}
              {patient.followUps.length === 1 ? 'visit' : 'visits'} recorded, newest first
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddFollowUp}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <Plus className="h-4 w-4" />
            Add Follow-up
          </button>
        </div>

        <FollowUpHistory
          followUps={patient.followUps}
          onAddFollowUp={onOpenAddFollowUp}
        />
      </section>
    </main>
  )
}
