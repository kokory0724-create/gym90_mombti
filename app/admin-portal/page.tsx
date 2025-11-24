'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function AdminPortalPage() {
  const router = useRouter()

  useEffect(() => {
    router.push('/admin-portal/dashboard')
  }, [router])

  return null
}

