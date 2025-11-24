'use client'

import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Save, FileText } from 'lucide-react'
import Link from 'next/link'

export default function NewConsultationMemberPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const memberIdParam = searchParams.get('memberId')
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    status: 'consultation', // 상담 상태
    notes: '',
    // 상담 정보
    consultation: {
      // 📅 1. 원하는 이용권 (필수)
      membershipType: [] as string[],
      // 🎯 2. 등록계기 (필수) - 체크박스
      registrationReason: [] as string[],
      // 💪 3. 운동목적 (필수)
      exerciseGoal: [] as string[],
      // 🏋️ 4. 운동경험
      exerciseExperience: 'none', // none, yes
      exerciseExperiencePeriod: '',
      // 📋 5. 운동계획
      weeklyExercisePlan: '',
      // 🔄 6. 내 몸을 변화 시키기 위해 시도한 종류
      triedMethods: [] as string[],
      // 🏥 7. 과거 병력 및 현재 병증
      medicalHistory: '',
      // 👨‍🏫 8. PT경험
      ptExperience: 'none', // none, yes
      ptSatisfaction: '', // 상, 중, 하
      // 🍽️ 9. 식습관
      mealHabits: [] as string[], // breakfast, lunch, dinner
      // 📝 10. 기타
      dailyWaterIntake: '',
      dailySleepHours: '',
      alcoholFrequency: '',
      alcoholAmount: '',
      smokingStatus: 'none', // none, yes
      // 🎯 11. 원하는 운동부위
      targetBodyParts: [] as string[],
      // ⏰ 12. 원하는 수업 시간 (필수)
      preferredSchedule: ''
    }
  })
  const [isLoading, setIsLoading] = useState(false)

  // memberId가 있으면 기존 회원 정보 로드
  useEffect(() => {
    if (memberIdParam) {
      const members = JSON.parse(localStorage.getItem('members') || '[]')
      const existingMember = members.find((m: any) => m.id === parseInt(memberIdParam))
      if (existingMember) {
        setFormData(prev => ({
          ...prev,
          name: existingMember.name || '',
          phone: existingMember.phone || '',
          email: existingMember.email || '',
          notes: existingMember.notes || ''
        }))
      }
    }
  }, [memberIdParam])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // 필수 항목 체크
    if (formData.consultation.membershipType.length === 0) {
      alert('원하는 이용권을 선택해주세요.')
      setIsLoading(false)
      return
    }
    if (formData.consultation.registrationReason.length === 0) {
      alert('등록계기를 선택해주세요.')
      setIsLoading(false)
      return
    }
    if (formData.consultation.exerciseGoal.length === 0) {
      alert('운동목적을 선택해주세요.')
      setIsLoading(false)
      return
    }
    if (!formData.consultation.preferredSchedule) {
      alert('원하는 수업 시간을 입력해주세요.')
      setIsLoading(false)
      return
    }

    try {
      const members = JSON.parse(localStorage.getItem('members') || '[]')
      
      // 회원 정보 저장 (기존 회원이면 업데이트, 아니면 새로 생성)
      let memberId: number
      if (memberIdParam) {
        memberId = parseInt(memberIdParam)
        const memberIndex = members.findIndex((m: any) => m.id === memberId)
        if (memberIndex !== -1) {
          members[memberIndex] = {
            ...members[memberIndex],
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
            status: formData.status,
            notes: formData.notes
          }
        }
      } else {
        memberId = Date.now()
        const newMember = {
          id: memberId,
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          status: formData.status,
          notes: formData.notes,
          createdAt: new Date().toISOString()
        }
        members.push(newMember)
      }
      
      // 상담 정보를 별도로 저장
      const consultationData = {
        id: Date.now(),
        memberId: memberId,
        ...formData.consultation,
        createdAt: new Date().toISOString()
      }
      
      localStorage.setItem('members', JSON.stringify(members))
      
      // 상담 정보 배열로 저장
      const consultations = JSON.parse(localStorage.getItem('consultations') || '[]')
      consultations.push(consultationData)
      localStorage.setItem('consultations', JSON.stringify(consultations))
      
      alert('상담회원이 등록되었습니다!')
      router.push('/admin-portal/members')
    } catch (error) {
      console.error('상담회원 등록 실패:', error)
      alert('상담회원 등록에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    if (name.startsWith('consultation.')) {
      const consultationField = name.replace('consultation.', '')
      setFormData({
        ...formData,
        consultation: {
          ...formData.consultation,
          [consultationField]: value
        }
      })
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }

  const handleCheckboxChange = (field: string, value: string, checked: boolean) => {
    if (field === 'consultation.registrationReason' || 
        field === 'consultation.exerciseGoal' || 
        field === 'consultation.triedMethods' ||
        field === 'consultation.mealHabits' ||
        field === 'consultation.targetBodyParts' ||
        field === 'consultation.membershipType') {
      const consultationField = field.replace('consultation.', '')
      const currentArray = formData.consultation[consultationField as keyof typeof formData.consultation] as string[]
      
      setFormData({
        ...formData,
        consultation: {
          ...formData.consultation,
          [consultationField]: checked
            ? [...currentArray, value]
            : currentArray.filter(item => item !== value)
        }
      })
    }
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/admin-portal/members"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            뒤로가기
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">상담회원 등록</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 기본 정보 */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">기본 정보</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  이름
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="이름을 입력하세요"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  전화번호
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="010-1234-5678"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  이메일
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="email@example.com"
                />
              </div>
            </div>
          </div>

          {/* 상담 정보 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-6">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-900">상담 정보</h2>
            </div>
            
            <div className="space-y-6">
              {/* 📅 1. 원하는 이용권 (필수) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 1. 원하는 이용권 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['PT 회원권', 'SPT 회원권'].map((type) => (
                    <label key={type} className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.consultation.membershipType.includes(type)}
                        onChange={(e) => handleCheckboxChange('consultation.membershipType', type, e.target.checked)}
                        className="mr-3 w-4 h-4"
                        required={formData.consultation.membershipType.length === 0}
                      />
                      <span className="text-sm font-medium text-gray-900">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 🎯 2. 등록계기 (필수) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🎯 2. 등록계기 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['우연히(지나가다가)', '지인소개', '전단지', '네이버플레이스', '파워링크', '인스타그램', '블로그', '특별히 원하는 코치님이 있어요'].map((reason) => (
                    <label key={reason} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consultation.registrationReason.includes(reason)}
                        onChange={(e) => handleCheckboxChange('consultation.registrationReason', reason, e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">{reason}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 💪 3. 운동목적 (필수) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💪 3. 운동목적 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {['다이어트', '근육성장', '기초체력향상', '건강유지', '체형교정'].map((goal) => (
                    <label key={goal} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consultation.exerciseGoal.includes(goal)}
                        onChange={(e) => handleCheckboxChange('consultation.exerciseGoal', goal, e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">{goal}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 🏋️ 4. 운동경험 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🏋️ 4. 운동경험
                </label>
                <div className="flex items-center space-x-4 mb-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="consultation.exerciseExperience"
                      value="none"
                      checked={formData.consultation.exerciseExperience === 'none'}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span>무</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="consultation.exerciseExperience"
                      value="yes"
                      checked={formData.consultation.exerciseExperience === 'yes'}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span>유</span>
                  </label>
                </div>
                {formData.consultation.exerciseExperience === 'yes' && (
                  <input
                    type="text"
                    name="consultation.exerciseExperiencePeriod"
                    value={formData.consultation.exerciseExperiencePeriod}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="헬스 경험 기간을 작성해주세요 (예: 1년)"
                  />
                )}
              </div>

              {/* 📋 5. 운동계획 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📋 5. 운동계획
                </label>
                <input
                  type="text"
                  name="consultation.weeklyExercisePlan"
                  value={formData.consultation.weeklyExercisePlan}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="일주일에 목표하고 있는 운동 횟수를 작성해주세요"
                />
              </div>

              {/* 🔄 6. 내 몸을 변화 시키기 위해 시도한 종류 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔄 6. 내 몸을 변화 시키기 위해 시도한 종류
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {['없음', '운동', '클리닉', '주사및 한약', '식단조절', '각종시술'].map((method) => (
                    <label key={method} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consultation.triedMethods.includes(method)}
                        onChange={(e) => handleCheckboxChange('consultation.triedMethods', method, e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">{method}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 🏥 7. 과거 병력 및 현재 병증 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🏥 7. 과거 병력 및 현재 병증
                </label>
                <textarea
                  name="consultation.medicalHistory"
                  value={formData.consultation.medicalHistory}
                  onChange={handleInputChange}
                  rows={3}
                  className="input-field"
                  placeholder="과거 병력 및 현재 병증을 작성해주세요"
                />
              </div>

              {/* 👨‍🏫 8. PT경험 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  👨‍🏫 8. PT경험
                </label>
                <div className="flex items-center space-x-4 mb-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="consultation.ptExperience"
                      value="none"
                      checked={formData.consultation.ptExperience === 'none'}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span>무</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="consultation.ptExperience"
                      value="yes"
                      checked={formData.consultation.ptExperience === 'yes'}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span>유</span>
                  </label>
                </div>
                {formData.consultation.ptExperience === 'yes' && (
                  <select
                    name="consultation.ptSatisfaction"
                    value={formData.consultation.ptSatisfaction}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="">만족도 선택</option>
                    <option value="상">상</option>
                    <option value="중">중</option>
                    <option value="하">하</option>
                  </select>
                )}
              </div>

              {/* 🍽️ 9. 식습관 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🍽️ 9. 식습관
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'breakfast', label: '아침' },
                    { value: 'lunch', label: '점심' },
                    { value: 'dinner', label: '저녁' }
                  ].map((meal) => (
                    <label key={meal.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consultation.mealHabits.includes(meal.value)}
                        onChange={(e) => handleCheckboxChange('consultation.mealHabits', meal.value, e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">{meal.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 📝 10. 기타 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📝 10. 기타
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">💧 하루 수분 섭취량</label>
                    <input
                      type="text"
                      name="consultation.dailyWaterIntake"
                      value={formData.consultation.dailyWaterIntake}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="예: 2L"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">😴 하루 수면 시간</label>
                    <input
                      type="text"
                      name="consultation.dailySleepHours"
                      value={formData.consultation.dailySleepHours}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="예: 7시간"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">🍷 음주 횟수와 주량</label>
                    <input
                      type="text"
                      name="consultation.alcoholFrequency"
                      value={formData.consultation.alcoholFrequency}
                      onChange={handleInputChange}
                      className="input-field"
                      placeholder="예: 주 2회, 소주 2병"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">🚭 흡연 유/무</label>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="consultation.smokingStatus"
                          value="none"
                          checked={formData.consultation.smokingStatus === 'none'}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        <span>무</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="consultation.smokingStatus"
                          value="yes"
                          checked={formData.consultation.smokingStatus === 'yes'}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        <span>유</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* 🎯 11. 원하는 운동부위 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🎯 11. 원하는 운동부위
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {['복부', '하체', '상체', '팔,다리', '전체적으로'].map((part) => (
                    <label key={part} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consultation.targetBodyParts.includes(part)}
                        onChange={(e) => handleCheckboxChange('consultation.targetBodyParts', part, e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">{part}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ⏰ 12. 원하는 수업 시간 (필수) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ⏰ 12. 원하는 수업 시간 <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="consultation.preferredSchedule"
                  value={formData.consultation.preferredSchedule}
                  onChange={handleInputChange}
                  rows={3}
                  className="input-field"
                  placeholder="요일 및 시간을 작성해주세요 (예: 월수금 오후 7시)"
                  required
                />
              </div>

              {/* 📌 기타 메모 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📌 기타 메모
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                  className="input-field"
                  placeholder="📌 기타 메모사항을 작성해주세요"
                />
              </div>
            </div>
          </div>

          {/* 버튼 */}
          <div className="flex items-center justify-end space-x-3">
            <Link
              href="/admin-portal/members"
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
              <span>{isLoading ? '등록 중...' : '등록하기'}</span>
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

