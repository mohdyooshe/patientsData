import { SearchX, UserPlus } from 'lucide-react'
import PatientCard from './PatientCard'

export default function PatientList({
  patients,
  searchQuery,
  onSelectPatient,
  onClearSearch,
  onOpenAddPatient,
}) {
  const hasQuery = searchQuery.trim().length > 0

  if (patients.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <SearchX className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {hasQuery ? 'No matching patients found' : 'No patient records yet'}
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          {hasQuery
            ? `No patients matched "${searchQuery.trim()}". Try searching by another name, patient ID, or mobile number.`
            : 'Add your first patient record to start managing consultations and follow-up visits.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {hasQuery && (
            <button
              type="button"
              onClick={onClearSearch}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear search
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAddPatient}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <UserPlus className="h-4 w-4" />
            Add New Patient
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {hasQuery
            ? `${patients.length} matching ${patients.length === 1 ? 'patient' : 'patients'}`
            : `All patients (${patients.length})`}
        </p>
      </div>

      <div className="space-y-2.5">
        {patients.map((patient) => (
          <PatientCard
            key={patient.id}
            patient={patient}
            onSelect={onSelectPatient}
          />
        ))}
      </div>
    </div>
  )
}
