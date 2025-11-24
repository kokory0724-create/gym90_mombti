'use client'

import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Save, FileText } from 'lucide-react'
import Link from 'next/link'

export default function EditSurveyPage() {
  const params = useParams()
  const router = useRouter()
  const memberId = parseInt(params.id as string)
  const recordId = params.recordId as string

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
  const [isLoadingData, setIsLoadingData] = useState(true)

  useEffect(() => {
    loadSurveyData()
  }, [memberId, recordId])

  const loadSurveyData = () => {
    try {
      const surveys = JSON.parse(localStorage.getItem(`surveys_${memberId}`) || '[]')
      const survey = surveys.find((s: any, i: number) => 
        (s.id || i).toString() === recordId || i.toString() === recordId
      )
      
      if (survey) {
        setFormData(prev => ({
          ...prev,
          survey: {
            nameConfirmed: survey.nameConfirmed || '',
            gender: survey.gender || '',
            birthDate: survey.birthDate || '',
            exerciseExperience: survey.exerciseExperience || '',
            exerciseGoal: survey.exerciseGoal || '',
            weeklyActivity: survey.weeklyActivity || '',
            activityIntensity: survey.activityIntensity || '',
            exerciseWill: survey.exerciseWill || '',
            dailyMeals: survey.dailyMeals || '',
            balancedDiet: survey.balancedDiet || '',
            sleepHours: survey.sleepHours || '',
            sleepQuality: survey.sleepQuality || '',
            specialNotes: survey.specialNotes || ''
          }
        }))
      } else {
        alert('설문지를 찾을 수 없습니다.')
        router.push(`/admin-portal/members/${memberId}`)
      }
    } catch (error) {
      console.error('설문지 로드 실패:', error)
      alert('설문지를 불러오는데 실패했습니다.')
      router.push(`/admin-portal/members/${memberId}`)
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const surveys = JSON.parse(localStorage.getItem(`surveys_${memberId}`) || '[]')
      const surveyIndex = surveys.findIndex((s: any, i: number) => 
        (s.id || i).toString() === recordId || i.toString() === recordId
      )
      
      if (surveyIndex === -1) {
        alert('설문지를 찾을 수 없습니다.')
        return
      }

      // 설문지 업데이트
      surveys[surveyIndex] = {
        ...surveys[surveyIndex],
        ...formData.survey,
        updatedAt: new Date().toISOString()
      }
      
      localStorage.setItem(`surveys_${memberId}`, JSON.stringify(surveys))
      
      alert('설문지가 수정되었습니다!')
      router.push(`/admin-portal/members/${memberId}`)
    } catch (error) {
      console.error('설문지 수정 실패:', error)
      alert('설문지 수정에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    // 설문지 필드인지 확인
    if (name.startsWith('survey.')) {
      const surveyField = name.replace('survey.', '')
      setFormData(prev => ({
        ...prev,
        survey: {
          ...prev.survey,
          [surveyField]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">설문지를 불러오는 중...</p>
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
              href={`/admin-portal/members/${memberId}`}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">설문지 수정</h1>
              <p className="text-sm text-gray-600 mt-1">몸BTI 설문지를 수정하세요</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📅 3. 회원 생년월일 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="survey.birthDate"
                    value={formData.survey.birthDate}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                {/* 5. 운동 경험 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    💪 5. 운동 경험
                  </label>
                  <textarea
                    name="survey.exerciseExperience"
                    value={formData.survey.exerciseExperience}
                    onChange={handleInputChange}
                    rows={3}
                    className="input-field"
                    placeholder="운동종목과 기간을 작성해주세요"
                  />
                </div>

                {/* 6. 운동 목적 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🎯 6. 운동 목적 <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="survey.exerciseGoal"
                    value={formData.survey.exerciseGoal}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="">선택하세요</option>
                    <option value="다이어트">다이어트</option>
                    <option value="근력증가">근력증가</option>
                    <option value="체력향상">체력향상</option>
                    <option value="체중증가(벌크업)">체중증가(벌크업)</option>
                    <option value="건강관리">건강관리</option>
                    <option value="바디프로필">바디프로필</option>
                    <option value="대회준비">대회준비</option>
                    <option value="기타">기타</option>
                  </select>
                </div>

                {/* 7. 일주일 신체활동 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🏃 7. 일주일에 몇 번 신체활동(운동)을 하나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.weeklyActivity"
                        value="1"
                        checked={formData.survey.weeklyActivity === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (거의 하지 않는다)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.weeklyActivity"
                        value="3"
                        checked={formData.survey.weeklyActivity === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (가끔한다)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.weeklyActivity"
                        value="5"
                        checked={formData.survey.weeklyActivity === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (규칙적으로 한다)</span>
                    </label>
                  </div>
                </div>

                {/* 9. 운동 의지 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🔥 9. 나는 운동을 꾸준히 이어가려는 의지와 계획을 가지고 있다. <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.exerciseWill"
                        value="1"
                        checked={formData.survey.exerciseWill === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (전혀 그렇지 않다)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.exerciseWill"
                        value="3"
                        checked={formData.survey.exerciseWill === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (보통이다)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.exerciseWill"
                        value="5"
                        checked={formData.survey.exerciseWill === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (매우 그렇다)</span>
                    </label>
                  </div>
                </div>

                {/* 11. 균형 잡힌 식단 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🥗 11. 균형 잡힌 식단(탄수화물, 단백질, 지방 고른 식사)를 얼마나 실천하시나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.balancedDiet"
                        value="1"
                        checked={formData.survey.balancedDiet === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (거의 안함)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.balancedDiet"
                        value="3"
                        checked={formData.survey.balancedDiet === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (때때로)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.balancedDiet"
                        value="5"
                        checked={formData.survey.balancedDiet === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (거의 항상)</span>
                    </label>
                  </div>
                </div>

                {/* 13. 수면의 질 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🌙 13. 수면 중 자주 깨어나거나, 뒤척이거나, 꿈이 많으신가요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.sleepQuality"
                        value="1"
                        checked={formData.survey.sleepQuality === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (뒤척이고 자주 깸)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.sleepQuality"
                        value="3"
                        checked={formData.survey.sleepQuality === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (가끔 깨어나지만 다시 잠듬)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.sleepQuality"
                        value="5"
                        checked={formData.survey.sleepQuality === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (매우 잘 잠)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* 오른쪽 열 */}
              <div className="space-y-6">
                {/* 4. 핸드폰 번호 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📱 4. 회원 핸드폰 번호 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="010-1234-5678"
                    required
                  />
                </div>

                {/* 8. 활동 강도 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ⚡ 8. 주로 어떤 강도의 신체활동을 하나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.activityIntensity"
                        value="1"
                        checked={formData.survey.activityIntensity === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (가벼운 활동)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.activityIntensity"
                        value="3"
                        checked={formData.survey.activityIntensity === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (중간 강도 활동)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.activityIntensity"
                        value="5"
                        checked={formData.survey.activityIntensity === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (높은 강도 활동)</span>
                    </label>
                  </div>
                </div>

                {/* 10. 식사 횟수 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🍽️ 10. 하루 몇 번의 식사를 하시나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.dailyMeals"
                        value="1"
                        checked={formData.survey.dailyMeals === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (1회 미만)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.dailyMeals"
                        value="3"
                        checked={formData.survey.dailyMeals === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (2회)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.dailyMeals"
                        value="5"
                        checked={formData.survey.dailyMeals === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (3회 이상 규칙적)</span>
                    </label>
                  </div>
                </div>

                {/* 12. 수면 시간 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    😴 12. 하루 평균 몇 시간 동안 수면을 취하시나요? <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.sleepHours"
                        value="1"
                        checked={formData.survey.sleepHours === '1'}
                        onChange={handleInputChange}
                        className="mr-2"
                        required
                      />
                      <span>1점 (4시간 이하)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.sleepHours"
                        value="3"
                        checked={formData.survey.sleepHours === '3'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>3점 (5~6시간)</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="survey.sleepHours"
                        value="5"
                        checked={formData.survey.sleepHours === '5'}
                        onChange={handleInputChange}
                        className="mr-2"
                      />
                      <span>5점 (7시간 이상)</span>
                    </label>
                  </div>
                </div>

                {/* 14. 기타 특이사항 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📝 14. 기타 특이사항
                  </label>
                  <textarea
                    name="survey.specialNotes"
                    value={formData.survey.specialNotes}
                    onChange={handleInputChange}
                    rows={4}
                    className="input-field"
                    placeholder="부상이력/운동목적 등을 작성해주세요"
                  />
                </div>
              </div>
            </div>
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
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{isLoading ? '수정 중...' : '수정하기'}</span>
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

