import { Trash2 } from 'lucide-react'

export default function MedicineInput({
  index,
  medicine,
  onChange,
  onRemove,
  error,
}) {
  const handleChange = (field, value) => {
    onChange(medicine.id, field, value)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Medicine #{index + 1}
        </span>
        <button
          type="button"
          onClick={() => onRemove(medicine.id)}
          aria-label={`Remove medicine ${index + 1}`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Medicine Name
          </label>
          <input
            type="text"
            value={medicine.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., Amoxicillin"
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-4 ${
              error
                ? 'border-red-300 focus:border-red-500 focus:ring-red-50'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-50'
            }`}
          />
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Dosage
          </label>
          <input
            type="text"
            value={medicine.dosage}
            onChange={(e) => handleChange('dosage', e.target.value)}
            placeholder="e.g., 500 mg"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Frequency
          </label>
          <input
            type="text"
            value={medicine.frequency}
            onChange={(e) => handleChange('frequency', e.target.value)}
            placeholder="e.g., Twice daily"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Duration
          </label>
          <input
            type="text"
            value={medicine.duration}
            onChange={(e) => handleChange('duration', e.target.value)}
            placeholder="e.g., 7 days"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Additional Instructions
          </label>
          <input
            type="text"
            value={medicine.instructions}
            onChange={(e) => handleChange('instructions', e.target.value)}
            placeholder="e.g., Take after meals"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
          />
        </div>
      </div>
    </div>
  )
}
