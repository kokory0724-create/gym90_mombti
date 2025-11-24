'use client'

import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Save, User, Phone, Mail } from 'lucide-react'
import Link from 'next/link'

export default function EditMemberPage() {
  const params = useParams()
  const router = useRouter()
  const memberId = parseInt(params.id as string)

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    status: 'active',
    notes: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMember, setIsLoadingMember] = useState(true)

  useEffect(() => {
    loadMemberData()
  }, [memberId])

  const loadMemberData = () => {
    try {
      const members = JSON.parse(localStorage.getItem('members') || '[]')
      const member = members.find((m: any) => m.id === memberId)
      
      if (member) {
        setFormData({
          name: member.name || '',
          phone: member.phone || '',
          email: member.email || '',
          status: member.status || 'active',
          notes: member.notes || ''
        })
      } else {
        alert('회원 정보를 찾을 수 없습니다.')
        router.push('/coach-portal/members')
      }
    } catch (error) {
      console.error('회원 정보 로드 실패:', error)
      alert('회원 정보를 불러오는데 실패했습니다.')
      router.push('/coach-portal/members')
    } finally {
      setIsLoadingMember(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const members = JSON.parse(localStorage.getItem('members') || '[]')
      const memberIndex = members.findIndex((m: any) => m.id === memberId)
      
      if (memberIndex === -1) {
        alert('회원 정보를 찾을 수 없습니다.')
        return
      }

      // 기존 회원 정보 유지하고 수정된 필드만 업데이트
      members[memberIndex] = {
        ...members[memberIndex],
        ...formData,
        updatedAt: new Date().toISOString()
      }
      
      localStorage.setItem('members', JSON.stringify(members))
      
      alert('회원 정보가 수정되었습니다!')
      router.push(`/coach-portal/members/${memberId}`)
    } catch (error) {
      console.error('회원 정보 수정 실패:', error)
      alert('회원 정보 수정에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  if (isLoadingMember) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">회원 정보를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Link
              href={`/coach-portal/members/${memberId}`}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">회원 정보 수정</h1>
              <p className="text-sm text-gray-600 mt-1">회원의 기본 정보를 수정하세요</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 기본 정보 */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">기본 정보</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-indigo-600" />
                    <span>이름 <span className="text-red-500">*</span></span>
                  </div>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="회원 이름"
                  required
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-indigo-600" />
                    <span>전화번호 <span className="text-red-500">*</span></span>
                  </div>
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="010-1234-5678"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-indigo-600" />
                    <span>이메일</span>
                  </div>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  상태
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="input-field"
                >
                  <option value="active">활성</option>
                  <option value="inactive">비활성</option>
                </select>
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                메모
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={4}
                className="input-field"
                placeholder="회원에 대한 추가 정보나 메모를 입력하세요"
              />
            </div>
          </div>

          {/* 버튼 */}
          <div className="flex items-center justify-end space-x-3">
            <Link
              href={`/coach-portal/members/${memberId}`}
              className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              취소
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{isLoading ? '저장 중...' : '저장하기'}</span>
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

