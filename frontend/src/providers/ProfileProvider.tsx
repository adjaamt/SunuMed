import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useWeb3Context } from '@/providers/Web3ContractProvider'

export type UserProfile = {
  address: string
  name: string
  avatarUrl: string
  specialty?: string
}

type ProfileContextValue = {
  profiles: Record<string, UserProfile>
  getProfile: (address: string) => UserProfile
  updateProfile: (address: string, data: Partial<UserProfile>) => void
}

const ProfileContext = createContext<ProfileContextValue | null>(null)

// A deterministic name generator for mock data
function generateMockName(address: string): string {
  const firstNames = ['Moussa', 'Fatou', 'Ibrahima', 'Aminata', 'Ousmane', 'Awa', 'Abdoulaye', 'Mariama']
  const lastNames = ['Diallo', 'Ndiaye', 'Sow', 'Fall', 'Ba', 'Diop', 'Sarr', 'Sy']
  
  // Use parts of the address to deterministically pick a name
  const addrLower = address.toLowerCase()
  const firstIndex = parseInt(addrLower.slice(2, 4), 16) % firstNames.length || 0
  const lastIndex = parseInt(addrLower.slice(4, 6), 16) % lastNames.length || 0

  return `${firstNames[firstIndex]} ${lastNames[lastIndex]}`
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { role, account, contract } = useWeb3Context()
  const [profiles, setProfiles] = useState<Record<string, UserProfile>>({})
  const [knownDoctors, setKnownDoctors] = useState<Set<string>>(new Set())

  // Load from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem('sunumed_profiles')
    if (stored) {
      try {
        setProfiles(JSON.parse(stored))
      } catch {
        // Ignore parse errors
      }
    }
  }, [])

  // Save to local storage whenever profiles change
  useEffect(() => {
    if (Object.keys(profiles).length > 0) {
      localStorage.setItem('sunumed_profiles', JSON.stringify(profiles))
    }
  }, [profiles])

  // Track the connected account's role from the blockchain
  useEffect(() => {
    if (account && role === 'doctor') {
      setKnownDoctors(prev => {
        const next = new Set(prev)
        next.add(account.toLowerCase())
        return next
      })
    }
  }, [account, role])

  // When we see an address in the encounter history (as a doctor field), check if it's a doctor
  const checkDoctor = async (address: string) => {
    const lowerAddr = address.toLowerCase()
    if (knownDoctors.has(lowerAddr)) return
    if (!contract) return
    try {
      const isDoc = await contract.isDoctor(address) as boolean
      if (isDoc) {
        setKnownDoctors(prev => {
          const next = new Set(prev)
          next.add(lowerAddr)
          return next
        })
      }
    } catch {
      // Ignore check errors
    }
  }

  const getProfile = (address: string): UserProfile => {
    const lowerAddr = address.toLowerCase()
    
    if (profiles[lowerAddr]) {
      return profiles[lowerAddr]
    }

    // Check if this address is a known doctor (from blockchain)
    const isDoctor = knownDoctors.has(lowerAddr)
    
    // If we haven't checked yet, trigger a background check
    if (!isDoctor && contract) {
      void checkDoctor(address)
    }

    const baseName = generateMockName(address)
    const name = isDoctor ? `Dr. ${baseName}` : baseName
    
    return {
      address: lowerAddr,
      name,
      avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${lowerAddr}`,
      specialty: isDoctor ? 'General Practice' : undefined
    }
  }

  const updateProfile = (address: string, data: Partial<UserProfile>) => {
    const lowerAddr = address.toLowerCase()
    setProfiles(prev => ({
      ...prev,
      [lowerAddr]: {
        ...getProfile(lowerAddr),
        ...data
      }
    }))
  }

  return (
    <ProfileContext.Provider value={{ profiles, getProfile, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  return context
}
