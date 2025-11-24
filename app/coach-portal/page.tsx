'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function CoachPortalPage() {
  const router = useRouter()

  useEffect(() => {
    router.push('/coach-portal/dashboard')
  }, [router])

  return null
}

