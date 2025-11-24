'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Scale, Calendar, Ruler, Weight, TrendingUp, Dumbbell, Percent, Activity, ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

export default function EditInbodyPage() {
  const params = useParams()
  const router = useRouter()
  const memberId = parseInt(params.id as string)
  const recordId = params.recordId as string

  const [formData, setFormData] = useState({
    date: '',
    height: '',
    weight: '',
    inbodyScore: '',
    muscleMass: '',
    bodyFatRate: '',
    bodyFatMass: '',
    visceralFat: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadRecordData()
  }, [memberId, recordId])

  const loadRecordData = () => {
    try {
      const inbodyData = JSON.parse(localStorage.getItem(`inbody_${memberId}`) || '[]')
      const record = inbodyData.find((r: any) => (r.id || 0).toString() === recordId || inbodyData.indexOf(r).toString() === recordId)
      
      if (record) {
        setFormData({
          date: record.date ? new Date(record.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          height: record.height?.toString() || '',
          weight: record.weight?.toString() || '',
          inbodyScore: record.inbodyScore?.toString() || '',
          muscleMass: record.muscleMass?.toString() || '',
          bodyFatRate: record.bodyFatRate?.toString() || '',
          bodyFatMass: record.bodyFatMass?.toString() || '',
          visceralFat: record.visceralFat?.toString() || ''
        })
      } else {
        alert('인바디 기록을 찾을 수 없습니다.')
        router.push(`/coach-portal/members/${memberId}`)
      }
    } catch (error) {
      console.error('인바디 기록 로드 실패:', error)
      alert('인바디 기록을 불러오는데 실패했습니다.')
      router.push(`/coach-portal/members/${memberId}`)
    } finally {
      setIsLoading(false)
    }
  }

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
      // 기존 인바디 데이터 가져오기
      const existingData = JSON.parse(localStorage.getItem(`inbody_${memberId}`) || '[]')
      
      // 기록 찾기
      const recordIndex = existingData.findIndex((r: any) => (r.id || 0).toString() === recordId || existingData.indexOf(r).toString() === recordId)
      
      if (recordIndex === -1) {
        alert('인바디 기록을 찾을 수 없습니다.')
        return
      }

      // 기록 업데이트
      const updatedRecord = {
        ...existingData[recordIndex],
        date: formData.date,
        height: parseFloat(formData.height) || 0,
        weight: parseFloat(formData.weight) || 0,
        inbodyScore: parseFloat(formData.inbodyScore) || 0,
        muscleMass: parseFloat(formData.muscleMass) || 0,
        bodyFatRate: parseFloat(formData.bodyFatRate) || 0,
        bodyFatMass: parseFloat(formData.bodyFatMass) || 0,
        visceralFat: parseFloat(formData.visceralFat) || 0,
        updatedAt: new Date().toISOString()
      }

      // BMI 계산 (키: m, 몸무게: kg)
      const heightInMeters = updatedRecord.height / 100
      if (heightInMeters > 0 && updatedRecord.weight > 0) {
        updatedRecord.bmi = (updatedRecord.weight / (heightInMeters * heightInMeters)).toFixed(1)
      }

      existingData[recordIndex] = updatedRecord
      
      // localStorage에 저장
      localStorage.setItem(`inbody_${memberId}`, JSON.stringify(existingData))

      // 성공 메시지
      alert('인바디 기록이 수정되었습니다!')
      
      // 회원 상세 페이지로 이동
      router.push(`/coach-portal/members/${memberId}`)
    } catch (error) {
      console.error('인바디 기록 수정 실패:', error)
      alert('인바디 기록 수정에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">인바디 기록을 불러오는 중...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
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
              <h1 className="text-2xl font-bold text-gray-900">인바디 기록 수정</h1>
              <p className="text-sm text-gray-600 mt-1">인바디 측정 결과를 수정하세요</p>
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

          {/* 키와 몸무게 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <Ruler className="w-4 h-4 text-indigo-600" />
                  <span>📏 키 (cm) <span className="text-red-500">*</span></span>
                </div>
              </label>
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleInputChange}
                className="input-field"
                placeholder="예: 170"
                min="0"
                step="0.1"
                required
              />
            </div>

            <div className="card">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <Weight className="w-4 h-4 text-indigo-600" />
                  <span>⚖️ 몸무게 (kg) <span className="text-red-500">*</span></span>
                </div>
              </label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
                className="input-field"
                placeholder="예: 70"
                min="0"
                step="0.1"
                required
              />
            </div>
          </div>

          {/* 인바디 점수 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span>📊 인바디 점수 <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="number"
              name="inbodyScore"
              value={formData.inbodyScore}
              onChange={handleInputChange}
              className="input-field"
              placeholder="예: 85"
              min="0"
              max="100"
              step="0.1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">0-100 사이의 점수를 입력하세요</p>
          </div>

          {/* 골격근량 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <Dumbbell className="w-4 h-4 text-indigo-600" />
                <span>💪 골격근량 (kg) <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="number"
              name="muscleMass"
              value={formData.muscleMass}
              onChange={handleInputChange}
              className="input-field"
              placeholder="예: 30.5"
              min="0"
              step="0.1"
              required
            />
          </div>

          {/* 체지방률 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <Percent className="w-4 h-4 text-indigo-600" />
                <span>📉 체지방률 (%) <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="number"
              name="bodyFatRate"
              value={formData.bodyFatRate}
              onChange={handleInputChange}
              className="input-field"
              placeholder="예: 20.5"
              min="0"
              max="100"
              step="0.1"
              required
            />
          </div>

          {/* 체지방량 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <span>🔬 체지방량 (kg) <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="number"
              name="bodyFatMass"
              value={formData.bodyFatMass}
              onChange={handleInputChange}
              className="input-field"
              placeholder="예: 14.5"
              min="0"
              step="0.1"
              required
            />
          </div>

          {/* 내장지방량 */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <Scale className="w-4 h-4 text-indigo-600" />
                <span>🫀 내장지방량 (level) <span className="text-red-500">*</span></span>
              </div>
            </label>
            <input
              type="number"
              name="visceralFat"
              value={formData.visceralFat}
              onChange={handleInputChange}
              className="input-field"
              placeholder="예: 8"
              min="0"
              step="0.1"
              required
            />
            <p className="text-xs text-gray-500 mt-1">내장지방 수준을 입력하세요</p>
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
              disabled={isSubmitting}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? '수정 중...' : '수정하기'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

