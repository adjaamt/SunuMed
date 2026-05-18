import type { MedicalRecordTuple } from '@/types/ehr'

/** Typed tuple normalizer for `getHistory` / `emergencyView` rows. */
export function normalizeMedicalRecord(raw: unknown): MedicalRecordTuple {
  const r = raw as Record<string, unknown>
  if ('time' in r && 'diagnosis' in r) {
    return {
      time: BigInt(r.time as string | bigint),
      diagnosis: String(r.diagnosis),
      medications: String(r.medications),
      ipfsHash: String(r.ipfsHash),
      doctor: String(r.doctor),
    }
  }
  return {
    time: BigInt(r[0] as string | bigint),
    diagnosis: String(r[1]),
    medications: String(r[2]),
    ipfsHash: String(r[3]),
    doctor: String(r[4]),
  }
}
