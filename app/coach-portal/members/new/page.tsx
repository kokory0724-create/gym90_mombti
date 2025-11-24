'use client'

import { useState, type FormEvent, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, FileText } from 'lucide-react'
import Link from 'next/link'

export default function NewMemberPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    status: 'active',
    notes: '',
    // 몸BTI 설문지
    survey: {
      nameConfirmed: '',
      gender: '',
      birthDate: '',
      exerciseExperience: '',
      exerciseGoal: '',
      weeklyActivity: '',
      activityIntensity: '',
      exerciseWill: '',
      dailyMeals: '',
      balancedDiet: '',
      sleepHours: '',
      sleepQuality: '',
      specialNotes: ''
    }
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const members = JSON.parse(localStorage.getItem('members') || '[]')
      const memberId = Date.now()
      const newMember = {
        id: memberId,
        ...formData,
        createdAt: new Date().toISOString()
      }
      
      // 설문지를 별도 배열로 저장
      const surveyData = {
        id: Date.now(),
        ...formData.survey,
        submissionDate: new Date().toISOString()
      }
      
      members.push(newMember)
      localStorage.setItem('members', JSON.stringify(members))
      
      // 설문지 배열로 저장
      const surveys = [surveyData]
      localStorage.setItem(`surveys_${memberId}`, JSON.stringify(surveys))
      
      router.push('/coach-portal/members')
    } catch (error) {
      console.error('회원 등록 실패:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    // 설문지 필드인지 확인
    if (name.startsWith('survey.')) {
      const surveyField = name.replace('survey.', '')
      setFormData({
        ...formData,
        survey: {
          ...formData.survey,
          [surveyField]: value
        }
      })
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/coach-portal/members"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            뒤로가기
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">PT/SPT회원 등록</h1>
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
                  이름 <span className="text-red-500">*</span>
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
                  전화번호 <span className="text-red-500">*</span>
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
                  이메일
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

          {/* 몸BTI 설문지 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-6">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-900">몸BTI 설문지</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 왼쪽 열 */}
              <div className="space-y-6">
                {/* 1. 회원이름 확인 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ✅ 1. 회원이름 확인 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.nameConfirmed"
                        value="Y"
                        checked={formData.survey.nameConfirmed === 'Y'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>Y (예)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.nameConfirmed"
                        value="N"
                        checked={formData.survey.nameConfirmed === 'N'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>N (아니오)</span>
                    </label>
                  </div>
                </div>

                {/* 2. 성별 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    👤 2. 회원 성별 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.gender"
                        value="male"
                        checked={formData.survey.gender === 'male'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>남성</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.gender"
                        value="female"
                        checked={formData.survey.gender === 'female'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>여성</span>
                    </label>
                  </div>
                </div>

                {/* 3. 생년월일 */}
                <div>
                  <label htmlFor="survey.birthDate" className="block text-sm font-medium text-gray-700 mb-2">
                    📅 3. 회원 생년월일 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="survey.birthDate"
                    name="survey.birthDate"
                    value={formData.survey.birthDate}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {/* 4. 핸드폰 번호 */}
                <div>
                  <label htmlFor="survey.phone" className="block text-sm font-medium text-gray-700 mb-2">
                    📱 4. 회원 핸드폰 번호 <span className="text-gray-500 text-xs">(- 포함 작성)</span>
                  </label>
                  <input
                    type="tel"
                    id="survey.phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="010-1234-5678"
                  />
                </div>

                {/* 5. 운동 경험 */}
                <div>
                  <label htmlFor="survey.exerciseExperience" className="block text-sm font-medium text-gray-700 mb-2">
                    💪 5. 운동 경험 <span className="text-gray-500 text-xs">(운동종목과 기간 작성)</span>
                  </label>
                  <textarea
                    id="survey.exerciseExperience"
                    name="survey.exerciseExperience"
                    value={formData.survey.exerciseExperience}
                    onChange={handleInputChange}
                    rows={3}
                    className="input-field"
                    placeholder="예: 헬스 2년, 수영 1년"
                  />
                </div>

                {/* 7. 일주일 신체활동 횟수 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📊 7. 일주일에 몇 번 신체활동(운동)을 하나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 거의 하지 않는다' },
                      { value: '3', label: '3점 - 가끔한다' },
                      { value: '5', label: '5점 - 규칙적으로 한다' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.weeklyActivity"
                          value={option.value}
                          checked={formData.survey.weeklyActivity === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 9. 운동 의지 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🔥 9. 나는 운동을 꾸준히 이어가려는 의지와 계획을 가지고 있다. <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 전혀 그렇지 않다' },
                      { value: '3', label: '3점 - 보통이다' },
                      { value: '5', label: '5점 - 매우 그렇다' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.exerciseWill"
                          value={option.value}
                          checked={formData.survey.exerciseWill === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 11. 균형 잡힌 식단 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🥗 11. 균형 잡힌 식단(탄수화물, 단백질, 지방 고른 식사)를 얼마나 실천하시나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 거의 안함' },
                      { value: '3', label: '3점 - 때때로' },
                      { value: '5', label: '5점 - 거의 항상' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.balancedDiet"
                          value={option.value}
                          checked={formData.survey.balancedDiet === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 13. 수면 질 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🌙 13. 수면 중 자주 깨어나거나, 뒤척이거나, 꿈이 많으신가요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 뒤척이고 자주 깸' },
                      { value: '3', label: '3점 - 가끔 깨어나지만 다시 잠듬' },
                      { value: '5', label: '5점 - 매우 잘 잠' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.sleepQuality"
                          value={option.value}
                          checked={formData.survey.sleepQuality === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* 오른쪽 열 */}
              <div className="space-y-6">
                {/* 6. 운동 목적 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🎯 6. 운동 목적 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['다이어트', '근력증가', '체력향상', '체중증가(벌크업)', '건강관리', '바디프로필', '대회준비', '기타'].map((goal) => (
                      <label key={goal} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.exerciseGoal"
                          value={goal}
                          checked={formData.survey.exerciseGoal === goal}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{goal}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 8. 신체활동 강도 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ⚡ 8. 주로 어떤 강도의 신체활동을 하나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 가벼운 활동' },
                      { value: '3', label: '3점 - 중간 강도 활동' },
                      { value: '5', label: '5점 - 높은 강도 활동' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.activityIntensity"
                          value={option.value}
                          checked={formData.survey.activityIntensity === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 10. 하루 식사 횟수 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🍽️ 10. 하루 몇 번의 식사를 하시나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 1회 미만' },
                      { value: '3', label: '3점 - 2회' },
                      { value: '5', label: '5점 - 3회 이상 규칙적' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.dailyMeals"
                          value={option.value}
                          checked={formData.survey.dailyMeals === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 12. 수면 시간 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    😴 12. 하루 평균 몇 시간 동안 수면을 취하시나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { value: '1', label: '1점 - 4시간 이하' },
                      { value: '3', label: '3점 - 5~6시간' },
                      { value: '5', label: '5점 - 7시간 이상' }
                    ].map((option) => (
                      <label key={option.value} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="radio"
                          name="survey.sleepHours"
                          value={option.value}
                          checked={formData.survey.sleepHours === option.value}
                          onChange={handleInputChange}
                          className="mr-2"
                          required
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 14. 기타 특이사항 */}
                <div>
                  <label htmlFor="survey.specialNotes" className="block text-sm font-medium text-gray-700 mb-2">
                    📝 14. 기타 특이사항을 작성해주세요. <span className="text-gray-500 text-xs">(부상이력/운동목적 등)</span>
                  </label>
                  <textarea
                    id="survey.specialNotes"
                    name="survey.specialNotes"
                    value={formData.survey.specialNotes}
                    onChange={handleInputChange}
                    rows={4}
                    className="input-field"
                    placeholder="부상 이력, 운동 목적, 기타 특이사항을 작성해주세요"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
            <Link
              href="/coach-portal/members"
              className="px-6 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              취소
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isLoading ? '저장 중...' : '저장'}</span>
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

