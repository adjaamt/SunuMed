import { useProfile } from '@/providers/ProfileProvider'
import { shortAddress } from '@/providers/Web3ContractProvider'
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'

type ProfileBadgeProps = {
  address: string
  size?: 'sm' | 'md' | 'lg'
  showAddress?: boolean
}

export function ProfileBadge({ address, size = 'md', showAddress = false }: ProfileBadgeProps) {
  const { getProfile } = useProfile()
  const [copied, setCopied] = useState(false)
  
  if (!address) return <span className="text-slate-400">—</span>

  const profile = getProfile(address)

  const sizeClasses = {
    sm: { img: 'h-6 w-6', name: 'text-xs', spec: 'text-[10px]' },
    md: { img: 'h-8 w-8', name: 'text-sm', spec: 'text-xs' },
    lg: { img: 'h-10 w-10', name: 'text-base', spec: 'text-sm' },
  }

  const copyAddress = async () => {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center gap-3">
      <img 
        src={profile.avatarUrl} 
        alt={profile.name}
        className={`${sizeClasses[size].img} rounded-full bg-slate-100 ring-1 ring-slate-200 object-cover`}
      />
      <div className="flex flex-col min-w-0">
        <p className={`${sizeClasses[size].name} font-semibold text-slate-900 truncate`}>
          {profile.name}
        </p>
        {(profile.specialty || showAddress) && (
          <p className={`${sizeClasses[size].spec} text-slate-500 font-medium truncate flex items-center gap-1.5`}>
            {profile.specialty}
            {profile.specialty && showAddress && <span>•</span>}
            {showAddress && (
              <button
                type="button"
                onClick={() => void copyAddress()}
                className="inline-flex items-center gap-1 font-mono hover:text-emerald-700 transition-colors cursor-pointer"
                title="Click to copy full address"
              >
                {shortAddress(address, 4)}
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3 opacity-40 hover:opacity-100" />
                )}
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  )
}
