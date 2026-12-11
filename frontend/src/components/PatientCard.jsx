import { ChevronRight, Phone, User } from 'lucide-react'

export default function PatientCard({ patient, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(patient.id)}
      className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 text-left shadow-sm transition-all hover:border-blue-300 hover:shadow-md focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <User className="h-5 w-5" />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="truncate text-base font-semibold text-slate-900 group-hover:text-blue-700">
              {patient.fullName}
            </span>
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              {patient.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              {patient.mobile}
            </span>
            <span>Age: {patient.age} yrs</span>
          </div>
        </div>
      </div>

      <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
    </button>
  )
}
