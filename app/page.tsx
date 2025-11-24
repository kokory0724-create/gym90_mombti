'use client'

import React, { useState, type ChangeEvent, type FormEvent } from 'react'
import { User, Lock, Eye, EyeOff } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    console.log('로그인 시도:', formData)
    
    // 관리자/트레이너 구분
    // 이메일에 'admin'이 포함되어 있으면 관리자, 아니면 트레이너
    const isAdmin = formData.email.toLowerCase().includes('admin')
    
    setTimeout(() => {
      setIsLoading(false)
      if (isAdmin) {
        console.log('관리자 로그인 성공')
        router.push('/admin-portal/dashboard')
      } else {
        console.log('코치 로그인 성공')
        router.push('/coach-portal/dashboard')
      }
    }, 1000)
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* 로고 및 제목 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">몸BTI</h1>
          <p className="text-gray-600">트레이너 전용 대시보드</p>
        </div>

        {/* 로그인 폼 */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                이메일
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field pl-10"
                  placeholder="trainer@example.com"
                  required
                />
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                비밀번호
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="input-field pl-10 pr-10"
                  placeholder="비밀번호를 입력하세요"
                  required
                />
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                '로그인'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <h4 className="text-sm font-semibold text-green-800 mb-2">테스트 로그인</h4>
              <div className="text-xs text-green-700">
                <p>아무 이메일과 비밀번호를 입력하세요</p>
                <p>예: test@test.com / 1234</p>
                <p className="mt-2">관리자: admin@admin.com</p>
                <p>트레이너: trainer@test.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 정보 */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>© 2024 몸BTI. 모든 권리 보유.</p>
        </div>
      </div>
    </div>
  )
}
