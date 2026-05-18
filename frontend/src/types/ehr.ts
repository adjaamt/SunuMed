export type UserRole = 'admin' | 'doctor' | 'patient' | 'unknown'

export type MedicalRecordTuple = {
  time: bigint
  diagnosis: string
  medications: string
  ipfsHash: string
  doctor: string
}
