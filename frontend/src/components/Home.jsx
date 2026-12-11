import { UserPlus } from 'lucide-react'
import PatientList from './PatientList'
import SearchBar from './SearchBar'

export default function Home({
  patients,
  searchQuery,
  onSearchChange,
  onClearSearch,
  onSelectPatient,
  onOpenAddPatient,
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Find a Patient
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Search by full or partial name, unique patient ID, or mobile number.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            onClear={onClearSearch}
          />

          <button
            type="button"
            onClick={onOpenAddPatient}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <UserPlus className="h-4 w-4" />
            Add New Patient
          </button>
        </div>
      </div>

      <PatientList
        patients={patients}
        searchQuery={searchQuery}
        onSelectPatient={onSelectPatient}
        onClearSearch={onClearSearch}
        onOpenAddPatient={onOpenAddPatient}
      />
    </main>
  )
}
