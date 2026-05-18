const LS_KEY = 'sunumed_staff_directory_v1'

function readRaw(): string[] {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === 'string').map((a) => a.toLowerCase())
  } catch {
    return []
  }
}

export function getStaffDirectory(): string[] {
  const set = new Set(readRaw())
  return [...set]
}

export function rememberClinician(address: string) {
  const a = address.toLowerCase()
  if (!a.startsWith('0x')) return
  const next = new Set(getStaffDirectory())
  next.add(a)
  localStorage.setItem(LS_KEY, JSON.stringify([...next]))
}

export function removeClinicianFromDirectory(address: string) {
  const a = address.toLowerCase()
  const next = getStaffDirectory().filter((x) => x !== a)
  localStorage.setItem(LS_KEY, JSON.stringify(next))
}
