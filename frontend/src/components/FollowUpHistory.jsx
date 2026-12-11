import { Calendar, CalendarClock, ClipboardList, FileText, Pill, Plus } from 'lucide-react'
import { formatDisplayDate, sortFollowUpsNewestFirst } from '../utils/patientUtils'

export default function FollowUpHistory({ followUps, onAddFollowUp }) {
  const sortedFollowUps = sortFollowUpsNewestFirst(followUps)

  if (sortedFollowUps.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <ClipboardList className="h-5 w-5" />
        </div>
        <h4 className="text-base font-semibold text-slate-900">
          No follow-up visits recorded yet
        </h4>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
          Record the first consultation, clinical findings, and prescription to begin this patient&apos;s visit timeline.
        </p>
        <button
          type="button"
          onClick={onAddFollowUp}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Follow-up
        </button>
      </div>
    )
  }

  return (
    <div className="relative space-y-5 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:hidden before:w-px before:bg-slate-200 sm:before:block">
      {sortedFollowUps.map((visit, index) => (
        <div key={visit.id} className="relative sm:pl-10">
          <span
            className={`absolute left-[9px] top-6 hidden h-3.5 w-3.5 rounded-full border-2 border-white ring-2 sm:block ${
              index === 0
                ? 'bg-blue-600 ring-blue-100'
                : 'bg-slate-300 ring-slate-100'
            }`}
            aria-hidden="true"
          />

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    {formatDisplayDate(visit.visitDate)}
                  </span>
                  {index === 0 && (
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      Latest Visit
                    </span>
                  )}
                </div>
                <h4 className="mt-1.5 text-base font-semibold text-slate-900">
                  {visit.diagnosis}
                </h4>
              </div>

              {visit.nextFollowUpDate && (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200/80">
                  <CalendarClock className="h-3.5 w-3.5 text-blue-600" />
                  Next Visit: {formatDisplayDate(visit.nextFollowUpDate)}
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Symptoms
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">
                  {visit.symptoms}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Examination Notes
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">
                  {visit.examinationNotes || 'No examination notes recorded.'}
                </p>
                {visit.testsAdvised && (
                  <p className="mt-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Tests advised:</span>{' '}
                    {visit.testsAdvised}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <Pill className="h-4 w-4 text-blue-600" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Prescription
                </p>
              </div>

              {visit.prescription && visit.prescription.length > 0 ? (
                <div className="divide-y divide-slate-200/80">
                  {visit.prescription.map((med) => (
                    <div
                      key={med.id}
                      className="flex flex-col gap-1 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <div>
                        <span className="text-sm font-semibold text-slate-900">
                          {med.name}
                        </span>{' '}
                        <span className="text-sm font-medium text-blue-700">
                          {med.dosage}
                        </span>
                        {med.instructions && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {med.instructions}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-xs font-medium text-slate-600 sm:text-right">
                        <span>{med.frequency}</span>
                        {med.duration && (
                          <>
                            <span className="mx-1.5 text-slate-300">•</span>
                            <span>{med.duration}</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No medicines prescribed.</p>
              )}
            </div>

            {visit.doctorsNotes && (
              <div className="mt-4 flex items-start gap-2 text-sm text-slate-700">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <span className="font-medium text-slate-900">Doctor&apos;s Notes: </span>
                  <span>{visit.doctorsNotes}</span>
                </div>
              </div>
            )}
          </article>
        </div>
      ))}
    </div>
  )
}
