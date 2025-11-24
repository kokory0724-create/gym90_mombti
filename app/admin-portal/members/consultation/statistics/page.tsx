'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, BarChart3, TrendingUp, Users, PieChart } from 'lucide-react'
import Link from 'next/link'

export default function ConsultationStatisticsPage() {
  const [statistics, setStatistics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStatistics()
  }, [])

  const loadStatistics = () => {
    try {
      const consultations = JSON.parse(localStorage.getItem('consultations') || '[]')
      const members = JSON.parse(localStorage.getItem('members') || '[]')
      
      // 상담 상태인 회원만 필터링
      const consultationMembers = members.filter((m: any) => m.status === 'consultation')
      
      if (consultations.length === 0) {
        setStatistics({
          total: 0,
          registrationReasons: {},
          exerciseGoals: {},
          exerciseExperience: { yes: 0, no: 0 },
          ptExperience: { yes: 0, no: 0 },
          ptSatisfaction: { 상: 0, 중: 0, 하: 0 },
          mealHabits: { breakfast: 0, lunch: 0, dinner: 0 },
          smokingStatus: { yes: 0, no: 0 },
          targetBodyParts: {},
          triedMethods: {}
        })
        setIsLoading(false)
        return
      }

      // 통계 계산
      const stats = {
        total: consultations.length,
        registrationReasons: {} as Record<string, number>,
        exerciseGoals: {} as Record<string, number>,
        exerciseExperience: { yes: 0, no: 0 },
        ptExperience: { yes: 0, no: 0 },
        ptSatisfaction: { 상: 0, 중: 0, 하: 0 },
        mealHabits: { breakfast: 0, lunch: 0, dinner: 0 },
        smokingStatus: { yes: 0, no: 0 },
        targetBodyParts: {} as Record<string, number>,
        triedMethods: {} as Record<string, number>
      }

      consultations.forEach((consultation: any) => {
        // 등록계기
        if (consultation.registrationReason && Array.isArray(consultation.registrationReason)) {
          consultation.registrationReason.forEach((reason: string) => {
            stats.registrationReasons[reason] = (stats.registrationReasons[reason] || 0) + 1
          })
        }

        // 운동목적
        if (consultation.exerciseGoal && Array.isArray(consultation.exerciseGoal)) {
          consultation.exerciseGoal.forEach((goal: string) => {
            stats.exerciseGoals[goal] = (stats.exerciseGoals[goal] || 0) + 1
          })
        }

        // 운동경험
        if (consultation.exerciseExperience === 'yes') {
          stats.exerciseExperience.yes++
        } else {
          stats.exerciseExperience.no++
        }

        // PT경험
        if (consultation.ptExperience === 'yes') {
          stats.ptExperience.yes++
          if (consultation.ptSatisfaction) {
            stats.ptSatisfaction[consultation.ptSatisfaction] = (stats.ptSatisfaction[consultation.ptSatisfaction] || 0) + 1
          }
        } else {
          stats.ptExperience.no++
        }

        // 식습관
        if (consultation.mealHabits && Array.isArray(consultation.mealHabits)) {
          if (consultation.mealHabits.includes('breakfast')) stats.mealHabits.breakfast++
          if (consultation.mealHabits.includes('lunch')) stats.mealHabits.lunch++
          if (consultation.mealHabits.includes('dinner')) stats.mealHabits.dinner++
        }

        // 흡연
        if (consultation.smokingStatus === 'yes') {
          stats.smokingStatus.yes++
        } else {
          stats.smokingStatus.no++
        }

        // 원하는 운동부위
        if (consultation.targetBodyParts && Array.isArray(consultation.targetBodyParts)) {
          consultation.targetBodyParts.forEach((part: string) => {
            stats.targetBodyParts[part] = (stats.targetBodyParts[part] || 0) + 1
          })
        }

        // 시도한 방법
        if (consultation.triedMethods && Array.isArray(consultation.triedMethods)) {
          consultation.triedMethods.forEach((method: string) => {
            stats.triedMethods[method] = (stats.triedMethods[method] || 0) + 1
          })
        }
      })

      setStatistics(stats)
    } catch (error) {
      console.error('통계 로드 실패:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculatePercentage = (value: number, total: number) => {
    if (total === 0) return 0
    return Math.round((value / total) * 100)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">통계를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (!statistics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">통계 데이터를 불러올 수 없습니다.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <Link
              href="/admin-portal/members"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">상담회원 통계</h1>
              <p className="text-sm text-gray-600 mt-1">상담 설문지 데이터 기반 통계 분석</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 전체 통계 */}
        <div className="card mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <Users className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-semibold text-gray-900">전체 현황</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-indigo-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">총 상담회원 수</p>
              <p className="text-3xl font-bold text-indigo-600">{statistics.total}명</p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">운동경험 있음</p>
              <p className="text-3xl font-bold text-green-600">
                {statistics.exerciseExperience.yes}명
              </p>
              <p className="text-xs text-gray-500 mt-1">
                ({calculatePercentage(statistics.exerciseExperience.yes, statistics.total)}%)
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl">
              <p className="text-sm text-gray-600 mb-1">PT경험 있음</p>
              <p className="text-3xl font-bold text-purple-600">
                {statistics.ptExperience.yes}명
              </p>
              <p className="text-xs text-gray-500 mt-1">
                ({calculatePercentage(statistics.ptExperience.yes, statistics.total)}%)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 등록계기 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-900">🎯 등록계기</h3>
            </div>
            <div className="space-y-3">
              {Object.entries(statistics.registrationReasons)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .map(([reason, count]) => (
                  <div key={reason}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{reason}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count}명 ({calculatePercentage(count as number, statistics.total)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full"
                        style={{ width: `${calculatePercentage(count as number, statistics.total)}%` }}
                      />
                    </div>
                  </div>
                ))}
              {Object.keys(statistics.registrationReasons).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">데이터가 없습니다</p>
              )}
            </div>
          </div>

          {/* 운동목적 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">💪 운동목적</h3>
            </div>
            <div className="space-y-3">
              {Object.entries(statistics.exerciseGoals)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .map(([goal, count]) => (
                  <div key={goal}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{goal}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count}명 ({calculatePercentage(count as number, statistics.total)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${calculatePercentage(count as number, statistics.total)}%` }}
                      />
                    </div>
                  </div>
                ))}
              {Object.keys(statistics.exerciseGoals).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">데이터가 없습니다</p>
              )}
            </div>
          </div>

          {/* 운동경험 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <PieChart className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">🏋️ 운동경험</h3>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700">유</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistics.exerciseExperience.yes}명 ({calculatePercentage(statistics.exerciseExperience.yes, statistics.total)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full"
                    style={{ width: `${calculatePercentage(statistics.exerciseExperience.yes, statistics.total)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700">무</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistics.exerciseExperience.no}명 ({calculatePercentage(statistics.exerciseExperience.no, statistics.total)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gray-400 h-3 rounded-full"
                    style={{ width: `${calculatePercentage(statistics.exerciseExperience.no, statistics.total)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* PT경험 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <PieChart className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">👨‍🏫 PT경험</h3>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700">유</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistics.ptExperience.yes}명 ({calculatePercentage(statistics.ptExperience.yes, statistics.total)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-purple-600 h-3 rounded-full"
                    style={{ width: `${calculatePercentage(statistics.ptExperience.yes, statistics.total)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700">무</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistics.ptExperience.no}명 ({calculatePercentage(statistics.ptExperience.no, statistics.total)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gray-400 h-3 rounded-full"
                    style={{ width: `${calculatePercentage(statistics.ptExperience.no, statistics.total)}%` }}
                  />
                </div>
              </div>
              {statistics.ptExperience.yes > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm font-medium text-gray-700 mb-3">PT 만족도</p>
                  <div className="space-y-2">
                    {['상', '중', '하'].map((level) => {
                      const count = statistics.ptSatisfaction[level] || 0
                      const total = statistics.ptExperience.yes
                      return (
                        <div key={level}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-gray-700">{level}</span>
                            <span className="text-sm font-medium text-gray-900">
                              {count}명 ({calculatePercentage(count, total)}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                level === '상' ? 'bg-green-600' : level === '중' ? 'bg-yellow-600' : 'bg-red-600'
                              }`}
                              style={{ width: `${calculatePercentage(count, total)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 식습관 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <BarChart3 className="w-5 h-5 text-orange-600" />
              <h3 className="text-lg font-semibold text-gray-900">🍽️ 식습관</h3>
            </div>
            <div className="space-y-3">
              {[
                { key: 'breakfast', label: '아침' },
                { key: 'lunch', label: '점심' },
                { key: 'dinner', label: '저녁' }
              ].map((meal) => {
                const count = statistics.mealHabits[meal.key] || 0
                return (
                  <div key={meal.key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{meal.label}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count}명 ({calculatePercentage(count, statistics.total)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-orange-600 h-2 rounded-full"
                        style={{ width: `${calculatePercentage(count, statistics.total)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 원하는 운동부위 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <TrendingUp className="w-5 h-5 text-pink-600" />
              <h3 className="text-lg font-semibold text-gray-900">🎯 원하는 운동부위</h3>
            </div>
            <div className="space-y-3">
              {Object.entries(statistics.targetBodyParts)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .map(([part, count]) => (
                  <div key={part}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{part}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count}명 ({calculatePercentage(count as number, statistics.total)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-pink-600 h-2 rounded-full"
                        style={{ width: `${calculatePercentage(count as number, statistics.total)}%` }}
                      />
                    </div>
                  </div>
                ))}
              {Object.keys(statistics.targetBodyParts).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">데이터가 없습니다</p>
              )}
            </div>
          </div>

          {/* 시도한 방법 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <BarChart3 className="w-5 h-5 text-teal-600" />
              <h3 className="text-lg font-semibold text-gray-900">🔄 시도한 방법</h3>
            </div>
            <div className="space-y-3">
              {Object.entries(statistics.triedMethods)
                .sort(([, a], [, b]) => (b as number) - (a as number))
                .map(([method, count]) => (
                  <div key={method}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{method}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count}명 ({calculatePercentage(count as number, statistics.total)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-teal-600 h-2 rounded-full"
                        style={{ width: `${calculatePercentage(count as number, statistics.total)}%` }}
                      />
                    </div>
                  </div>
                ))}
              {Object.keys(statistics.triedMethods).length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">데이터가 없습니다</p>
              )}
            </div>
          </div>

          {/* 흡연 통계 */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-4">
              <PieChart className="w-5 h-5 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">🚭 흡연 유/무</h3>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700">유</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistics.smokingStatus.yes}명 ({calculatePercentage(statistics.smokingStatus.yes, statistics.total)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-red-600 h-3 rounded-full"
                    style={{ width: `${calculatePercentage(statistics.smokingStatus.yes, statistics.total)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-700">무</span>
                  <span className="text-sm font-medium text-gray-900">
                    {statistics.smokingStatus.no}명 ({calculatePercentage(statistics.smokingStatus.no, statistics.total)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gray-400 h-3 rounded-full"
                    style={{ width: `${calculatePercentage(statistics.smokingStatus.no, statistics.total)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

