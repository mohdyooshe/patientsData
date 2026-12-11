import { Pill, Plus } from 'lucide-react'
import MedicineInput from './MedicineInput'

export default function PrescriptionForm({
  medicines,
  onAddMedicine,
  onUpdateMedicine,
  onRemoveMedicine,
  medicineErrors = {},
}) {
  return (
    <div className="space-y-3 border-t border-slate-200 pt-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pill className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-semibold text-slate-900">Prescription</h3>
        </div>
        <button
          type="button"
          onClick={onAddMedicine}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Medicine
        </button>
      </div>

      {medicines.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center">
          <p className="text-sm text-slate-500">
            No medicines added for this visit.
          </p>
          <button
            type="button"
            onClick={onAddMedicine}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add a medicine
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {medicines.map((medicine, index) => (
            <MedicineInput
              key={medicine.id}
              index={index}
              medicine={medicine}
              onChange={onUpdateMedicine}
              onRemove={onRemoveMedicine}
              error={medicineErrors[medicine.id]}
            />
          ))}
        </div>
      )}
    </div>
  )
}
