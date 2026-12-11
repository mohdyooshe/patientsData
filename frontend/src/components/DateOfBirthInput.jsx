import { useRef, useState } from 'react'
import { Calendar } from 'lucide-react'
import { getTodayDateString, isValidCalendarDate } from '../utils/patientUtils'

function parseIsoParts(isoString) {
  if (!isoString || !/^\d{4}-\d{2}-\d{2}$/.test(isoString)) {
    return { day: '', month: '', year: '' }
  }
  const [year, month, day] = isoString.split('-')
  return { day, month, year }
}

export default function DateOfBirthInput({ value, onChange, hasError }) {
  const initial = parseIsoParts(value)
  const [day, setDay] = useState(initial.day)
  const [month, setMonth] = useState(initial.month)
  const [year, setYear] = useState(initial.year)

  const dayRef = useRef(null)
  const monthRef = useRef(null)
  const yearRef = useRef(null)
  const nativePickerRef = useRef(null)

  const emitIfComplete = (nextDay, nextMonth, nextYear) => {
    if (nextDay.length === 2 && nextMonth.length === 2 && nextYear.length === 4) {
      const y = Number(nextYear)
      const m = Number(nextMonth)
      const d = Number(nextDay)
      if (isValidCalendarDate(y, m, d)) {
        onChange(`${nextYear}-${nextMonth}-${nextDay}`)
        return
      }
    }
    if (value !== '') {
      onChange('')
    }
  }

  const handleDayChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 2)
    if (digits.length === 2 && Number(digits) > 31) {
      digits = '31'
    }
    setDay(digits)
    emitIfComplete(digits, month, year)
    if (digits.length === 2) {
      monthRef.current?.focus()
      monthRef.current?.select()
    }
  }

  const handleMonthChange = (e) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 2)
    if (digits.length === 2 && Number(digits) > 12) {
      digits = '12'
    }
    setMonth(digits)
    emitIfComplete(day, digits, year)
    if (digits.length === 2) {
      yearRef.current?.focus()
      yearRef.current?.select()
    }
  }

  const handleYearChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4)
    setYear(digits)
    emitIfComplete(day, month, digits)
  }

  const handleSegmentBlur = (segment) => {
    if (segment === 'day' && day.length === 1 && Number(day) >= 1) {
      const padded = day.padStart(2, '0')
      setDay(padded)
      emitIfComplete(padded, month, year)
    }
    if (segment === 'month' && month.length === 1 && Number(month) >= 1) {
      const padded = month.padStart(2, '0')
      setMonth(padded)
      emitIfComplete(day, padded, year)
    }
  }

  const handleSegmentKeyDown = (segment, e) => {
    if (e.key === '/' || e.key === '-') {
      e.preventDefault()
      if (segment === 'day') {
        handleSegmentBlur('day')
        monthRef.current?.focus()
        monthRef.current?.select()
      } else if (segment === 'month') {
        handleSegmentBlur('month')
        yearRef.current?.focus()
        yearRef.current?.select()
      }
      return
    }

    if (e.key === 'Backspace') {
      if (segment === 'month' && month === '') {
        e.preventDefault()
        dayRef.current?.focus()
      } else if (segment === 'year' && year === '') {
        e.preventDefault()
        monthRef.current?.focus()
      }
    }

    if (e.key === 'ArrowRight') {
      if (segment === 'day' && e.target.selectionStart === day.length) {
        monthRef.current?.focus()
      } else if (segment === 'month' && e.target.selectionStart === month.length) {
        yearRef.current?.focus()
      }
    }

    if (e.key === 'ArrowLeft') {
      if (segment === 'year' && e.target.selectionStart === 0) {
        monthRef.current?.focus()
      } else if (segment === 'month' && e.target.selectionStart === 0) {
        dayRef.current?.focus()
      }
    }
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').trim()
    // Match DD/MM/YYYY, DD-MM-YYYY, or YYYY-MM-DD
    const dmyMatch = text.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
    const ymdMatch = text.match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/)

    if (dmyMatch) {
      e.preventDefault()
      const d = dmyMatch[1].padStart(2, '0')
      const m = dmyMatch[2].padStart(2, '0')
      const y = dmyMatch[3]
      setDay(d)
      setMonth(m)
      setYear(y)
      emitIfComplete(d, m, y)
    } else if (ymdMatch) {
      e.preventDefault()
      const y = ymdMatch[1]
      const m = ymdMatch[2].padStart(2, '0')
      const d = ymdMatch[3].padStart(2, '0')
      setDay(d)
      setMonth(m)
      setYear(y)
      emitIfComplete(d, m, y)
    }
  }

  const handleNativePickerChange = (e) => {
    const picked = e.target.value
    if (!picked) return
    const parts = parseIsoParts(picked)
    setDay(parts.day)
    setMonth(parts.month)
    setYear(parts.year)
    onChange(picked)
  }

  const openNativePicker = () => {
    const picker = nativePickerRef.current
    if (!picker) return
    if (typeof picker.showPicker === 'function') {
      picker.showPicker()
    } else {
      picker.focus()
      picker.click()
    }
  }

  const hasPartialDate =
    (day.length > 0 || month.length > 0 || year.length > 0) &&
    !(day.length === 2 && month.length === 2 && year.length === 4 && isValidCalendarDate(Number(year), Number(month), Number(day)))

  return (
    <div className="relative">
      <div
        className={`flex items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-sm shadow-xs transition-colors focus-within:ring-4 ${
          hasError
            ? 'border-red-300 focus-within:border-red-500 focus-within:ring-red-50'
            : 'border-slate-200 focus-within:border-blue-500 focus-within:ring-blue-50'
        }`}
        onPaste={handlePaste}
      >
        <div className="flex items-center gap-1 font-medium text-slate-900">
          <input
            ref={dayRef}
            type="text"
            inputMode="numeric"
            value={day}
            onChange={handleDayChange}
            onBlur={() => handleSegmentBlur('day')}
            onKeyDown={(e) => handleSegmentKeyDown('day', e)}
            placeholder="DD"
            aria-label="Birth day"
            className="w-7 bg-transparent text-center text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
          />
          <span className="select-none text-slate-300">/</span>
          <input
            ref={monthRef}
            type="text"
            inputMode="numeric"
            value={month}
            onChange={handleMonthChange}
            onBlur={() => handleSegmentBlur('month')}
            onKeyDown={(e) => handleSegmentKeyDown('month', e)}
            placeholder="MM"
            aria-label="Birth month"
            className="w-8 bg-transparent text-center text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
          />
          <span className="select-none text-slate-300">/</span>
          <input
            ref={yearRef}
            type="text"
            inputMode="numeric"
            value={year}
            onChange={handleYearChange}
            onKeyDown={(e) => handleSegmentKeyDown('year', e)}
            placeholder="YYYY"
            aria-label="Birth year"
            className="w-12 bg-transparent text-center text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {hasPartialDate && (
            <span className="text-[11px] font-medium text-amber-600">
              DD/MM/YYYY
            </span>
          )}
          <button
            type="button"
            onClick={openNativePicker}
            title="Pick from calendar"
            aria-label="Open calendar date picker"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 focus:outline-none"
          >
            <Calendar className="h-4 w-4" />
          </button>
        </div>
      </div>

      <input
        ref={nativePickerRef}
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        max={getTodayDateString()}
        value={value}
        onChange={handleNativePickerChange}
        className="pointer-events-none absolute right-2 bottom-0 h-0 w-0 opacity-0"
      />
    </div>
  )
}
