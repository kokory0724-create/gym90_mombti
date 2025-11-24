'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { TrendingUp, Calendar, ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

export default function NewMoraphitPage() {
  const params = useParams()
  const router = useRouter()
  const memberId = parseInt(params.id as string)

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    score: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // 기존 모라핏 데이터 가져오기
      const storedData = localStorage.getItem(`moraphit_${memberId}`)
      let existingData: any[] = []
      
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData)
          // 배열인지 확인하고, 객체인 경우 배열로 변환
          if (Array.isArray(parsed)) {
            existingData = parsed
          } else if (parsed && typeof parsed === 'object') {
            // 기존 단일 객체 형식을 배열로 변환
            existingData = [parsed]
          }
        } catch (error) {
          console.error('데이터 파싱 오류:', error)
          existingData = []
        }
      }
      
      // 새 기록 추가
      const newRecord = {
        id: Date.now(),
        date: formData.date,
        score: parseFloat(formData.score) || 0,
        createdAt: new Date().toISOString()
      }

      // 최신 기록을 맨 앞에 추가
      existingData.unshift(newRecord)
      
      // localStorage에 저장
      localStorage.setItem(`moraphit_${memberId}`, JSON.stringify(existingData))

      // 성공 메시지
      alert('모라핏 기록이 추가되었습니다!')
      
      // 회원 상세 페이지로 이동
      router.push(`/admin-portal/members/${memberId}`)
    } catch (error) {
      console.error('모라핏 기록 저장 실패:', error)
      alert('모라핏 기록 저장에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Link
              href={`/admin-portal/members/${memberId}`}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">모라핏 기록 추가</h1>
              <p className="text-sm text-gray-600 mt-1">회원의 움직임 테스트 점수를 입력하세요</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 측정 날짜 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <span>📅 측정 날짜 <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="input-field"
              required
            />
          </div>

          {/* 움직임 테스트 점수 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span>📊 움직임 테스트 점수 (0-100) <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="number"
              name="score"
              value={formData.score}
              onChange={handleInputChange}
              className="input-field"
              placeholder="예: 85"
              min="0"
              max="100"
              step="0.1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              75점 이상: A 등급, 75점 미만: Z 등급
            </p>
            {formData.score && (
              <div className="mt-3 p-3 rounded-lg bg-gray-50">
                <p className="text-sm text-gray-600">
                  등급: <span className={`font-semibold ${
                    parseFloat(formData.score) >= 75 ? 'text-green-600' : 'text-orange-600'
                  }`}>
                    {parseFloat(formData.score) >= 75 ? 'A' : 'Z'}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* 버튼 */}
          <div className="flex items-center justify-end space-x-3">
            <Link
              href={`/admin-portal/members/${memberId}`}
              className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              취소
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? '저장 중...' : '저장하기'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

