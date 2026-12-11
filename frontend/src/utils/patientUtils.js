/**
 * Generates a unique patient ID (e.g., PT-1007) guaranteed not to collide
 * with existing records.
 */
export function generatePatientId(existingPatients = []) {
  const numericIds = existingPatients
    .map((p) => {
      const match = String(p.id).match(/(\d+)$/)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter((num) => !Number.isNaN(num))

  let nextNum = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1001
  const existingSet = new Set(existingPatients.map((p) => p.id.toUpperCase()))

  while (existingSet.has(`PT-${nextNum}`)) {
    nextNum += 1
  }

  return `PT-${nextNum}`
}

/**
 * Returns today's local date formatted as YYYY-MM-DD for date inputs.
 */
export function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Checks whether (year, month, day) represents a valid real calendar date.
 */
export function isValidCalendarDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false
  }
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false
  }
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

/**
 * Checks whether a YYYY-MM-DD date string is strictly in the future compared to today.
 */
export function isFutureDateString(dobString) {
  if (!dobString) return false
  const parts = dobString.split('-').map(Number)
  if (parts.length !== 3) return false
  const [year, month, day] = parts
  if (!isValidCalendarDate(year, month, day)) return false

  const inputDate = new Date(year, month - 1, day)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return inputDate > today
}

/**
 * Calculates age in completed years from a YYYY-MM-DD date string.
 * Returns '' if invalid or in the future.
 */
export function calculateAgeFromDob(dobString) {
  if (!dobString) return ''
  const parts = dobString.split('-').map(Number)
  if (parts.length !== 3) return ''
  const [year, month, day] = parts
  if (!isValidCalendarDate(year, month, day)) return ''

  const today = new Date()
  let age = today.getFullYear() - year
  const monthDiff = today.getMonth() + 1 - month
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1
  }
  return age >= 0 ? String(age) : ''
}

/**
 * Sanitizes full name input: allows alphabets and single spaces only
 * (no digits or symbols), capped at maxLength characters.
 */
export function sanitizeFullNameInput(rawValue, maxLength = 40) {
  return rawValue
    .replace(/[^\p{L} ]/gu, '')
    .replace(/^\s+/, '')
    .replace(/ {2,}/g, ' ')
    .slice(0, maxLength)
}

/**
 * Formats a YYYY-MM-DD date string into a readable clinical format.
 */
export function formatDisplayDate(dateString) {
  if (!dateString) return 'Not specified'
  const parsed = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateString

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Filters patients by partial name, unique patient ID, or mobile number.
 */
export function filterPatients(patients, query) {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return patients

  const normalizedQueryDigits = trimmed.replace(/[\s\-()+]/g, '')

  return patients.filter((patient) => {
    const matchesName = patient.fullName.toLowerCase().includes(trimmed)
    const matchesId = patient.id.toLowerCase().includes(trimmed)
    const normalizedMobile = patient.mobile.replace(/[\s\-()+]/g, '').toLowerCase()
    const matchesMobile =
      patient.mobile.toLowerCase().includes(trimmed) ||
      (normalizedQueryDigits.length > 0 && normalizedMobile.includes(normalizedQueryDigits))

    return matchesName || matchesId || matchesMobile
  })
}

/**
 * Sorts follow-up records newest-first by visitDate (and insertion order fallback).
 */
export function sortFollowUpsNewestFirst(followUps = []) {
  return [...followUps].sort((a, b) => {
    if (a.visitDate === b.visitDate) return 0
    return a.visitDate > b.visitDate ? -1 : 1
  })
}
