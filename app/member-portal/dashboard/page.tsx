'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { User, BarChart3, Activity, Target, Calendar, TrendingUp, Award, LogOut, FileText, Sparkles, Scale, CalendarDays, Trophy, Brain, ActivitySquare, TargetIcon, TrendingUpIcon } from 'lucide-react'
import Link from 'next/link'

export default function MemberDashboardPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const memberId = searchParams.get('memberId')
  
  const [memberData, setMemberData] = useState<any>(null)
  const [mombTiData, setMombTiData] = useState<any>(null)
  const [inbodyData, setInbodyData] = useState<any[]>([])
  const [workoutData, setWorkoutData] = useState<any[]>([])
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient || !memberId) return

    // 회원 데이터 로드
    const savedMembers = localStorage.getItem('members')
    if (savedMembers) {
      const members = JSON.parse(savedMembers)
      const member = members.find((m: any) => m.id === parseInt(memberId))
      if (member) {
        setMemberData(member)
      }
    }

    // 인바디 데이터 로드
    const savedInbody = localStorage.getItem(`inbody_${memberId}`)
    if (savedInbody) {
      const inbodyRecords = JSON.parse(savedInbody)
      setInbodyData(inbodyRecords)
    }

    // 운동일지 데이터 로드
    const savedWorkout = localStorage.getItem(`workout_${memberId}`)
    if (savedWorkout) {
      const workoutRecords = JSON.parse(savedWorkout)
      setWorkoutData(workoutRecords)
    }

    // 몸BTI 데이터 생성 (간단한 버전)
    if (memberData?.survey && inbodyData.length > 0) {
      const survey = memberData.survey
      const latestInbody = inbodyData[0]
      
      // 몸BTI 코드 계산
      const inbodyScore = latestInbody.inbodyScore || 0
      const physicalActivityScore = ((survey.weeklyActivity || 0) * 10) + ((survey.activityIntensity || 0) * 10)
      const dietScore = ((survey.dailyMeals || 0) * 10) + ((survey.balancedDiet || 0) * 10)
      const sleepScore = ((survey.sleepHours || 0) * 10) + ((survey.sleepQuality || 0) * 10)
      const movementScore = (survey.exerciseWill || 0) * 20

      const code1 = inbodyScore >= 75 ? 'E' : 'I'
      const code2 = physicalActivityScore >= 75 ? 'N' : 'S'
      const code3 = dietScore >= 75 ? 'F' : 'T'
      const code4 = sleepScore >= 75 ? 'J' : 'P'
      const code5 = movementScore >= 75 ? 'A' : 'Z'

      setMombTiData({
        code: `${code1}${code2}${code3}${code4}${code5}`,
        scores: {
          inbody: inbodyScore,
          physicalActivity: physicalActivityScore,
          diet: dietScore,
          sleep: sleepScore,
          movement: movementScore
        }
      })
    }
  }, [isClient, memberId, memberData, inbodyData])

  const handleLogout = () => {
    sessionStorage.removeItem('currentMember')
    router.push('/member-portal')
  }

  if (!isClient || !memberId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (!memberData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
        <div className="text-center">
          <p className="text-gray-600 mb-4">회원 정보를 찾을 수 없습니다.</p>
          <button
            onClick={() => router.push('/member-portal')}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            로그인 페이지로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
      {/* 상단 네비게이션 - 회원 전용 스타일 */}
      <nav className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-3">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  {memberData.name}님의 마이페이지
                </h1>
                <p className="text-xs text-white/80">회원 포털</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center text-white hover:text-white/80 transition-colors bg-white/20 px-4 py-2 rounded-lg"
            >
              <LogOut className="w-4 h-4 mr-2" />
              로그아웃
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        {/* 환영 메시지 */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            안녕하세요, {memberData.name}님! 👋
          </h2>
          <p className="text-gray-600">오늘도 건강한 하루 되세요!</p>
        </div>

        {/* 설문지 작성 버튼 - 회원 전용 강조 */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 shadow-lg border-2 border-purple-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-14 h-14 bg-white/30 rounded-2xl flex items-center justify-center mr-4 backdrop-blur-sm">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">몸비티아이 설문지</h3>
                  <p className="text-white/90 text-sm">나의 건강 상태를 체크하고 맞춤 분석을 받아보세요</p>
                </div>
              </div>
              <button
                onClick={() => window.location.href = `/member-portal/survey?memberId=${memberId}`}
                className="bg-white text-purple-600 px-8 py-4 rounded-xl font-bold hover:bg-white/90 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105"
              >
                설문지 작성하기 →
              </button>
            </div>
          </div>
        </div>

        {/* 주요 지표 카드들 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* 몸BTI 코드 */}
          <div className="bg-gradient-to-br from-indigo-100 via-indigo-200 to-purple-200 rounded-2xl p-6 shadow-sm border border-indigo-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-indigo-300 rounded-xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-indigo-700" />
              </div>
              <Sparkles className="w-5 h-5 text-indigo-500" />
            </div>
            <h3 className="text-lg font-semibold text-indigo-800 mb-2">내 몸BTI</h3>
            <div className="text-3xl font-bold text-indigo-900 mb-1">
              {mombTiData?.code || 'N/A'}
            </div>
            <p className="text-sm text-indigo-600">개인 맞춤 분석</p>
          </div>

          {/* 최근 체중 */}
          <div className="bg-gradient-to-br from-emerald-100 via-emerald-200 to-teal-200 rounded-2xl p-6 shadow-sm border border-emerald-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-300 rounded-xl flex items-center justify-center">
                <Scale className="w-6 h-6 text-emerald-700" />
              </div>
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg font-semibold text-emerald-800 mb-2">현재 체중</h3>
            <div className="text-3xl font-bold text-emerald-900 mb-1">
              {inbodyData[0]?.weight || 'N/A'}kg
            </div>
            <p className="text-sm text-emerald-600">최근 인바디 측정</p>
          </div>

          {/* 설문 완료 여부 */}
          <div className="bg-gradient-to-br from-amber-100 via-amber-200 to-orange-200 rounded-2xl p-6 shadow-sm border border-amber-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-amber-300 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-amber-700" />
              </div>
              <Trophy className="w-5 h-5 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold text-amber-800 mb-2">설문 상태</h3>
            <div className="text-3xl font-bold text-amber-900 mb-1">
              {memberData.survey && Object.keys(memberData.survey).length > 0 ? '완료' : '미완료'}
            </div>
            <p className="text-sm text-amber-600">몸BTI 설문 작성</p>
          </div>

          {/* 운동일지 */}
          <div className="bg-gradient-to-br from-rose-100 via-rose-200 to-pink-200 rounded-2xl p-6 shadow-sm border border-rose-200 hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-rose-300 rounded-xl flex items-center justify-center">
                <ActivitySquare className="w-6 h-6 text-rose-700" />
              </div>
              <CalendarDays className="w-5 h-5 text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold text-rose-800 mb-2">운동일지</h3>
            <div className="text-3xl font-bold text-rose-900 mb-1">
              {workoutData.length}회
            </div>
            <p className="text-sm text-rose-600">총 운동 기록</p>
          </div>
        </div>

        {/* 빠른 액션 버튼들 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link
            href={`/member-portal/my-momb-ti?memberId=${memberId}`}
            className="bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                <Brain className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">My 몸BTI Report</h3>
                <p className="text-sm text-gray-500">나의 건강 분석 리포트</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">상세 분석 보기 →</p>
          </Link>

          <Link
            href={`/member-portal/my-inbody?memberId=${memberId}`}
            className="bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                <Scale className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Inbody Records</h3>
                <p className="text-sm text-gray-500">인바디 측정 기록</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">기록 보기 →</p>
          </Link>

          <Link
            href={`/member-portal/my-workout?memberId=${memberId}`}
            className="bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-amber-200 transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                <ActivitySquare className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Workout Log</h3>
                <p className="text-sm text-gray-500">운동일지 기록</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">기록 보기 →</p>
          </Link>
        </div>

        {/* 최근 활동 */}
        <div className="bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-purple-500" />
            <span>최근 활동</span>
          </h3>
          <div className="space-y-3">
            {inbodyData.length > 0 && (
              <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <Scale className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">인바디 측정</p>
                    <p className="text-xs text-gray-500">{inbodyData[0].date || '최근 측정'}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-emerald-600">{inbodyData[0].weight}kg</span>
              </div>
            )}
            {memberData.survey && Object.keys(memberData.survey).length > 0 && (
              <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">몸BTI 설문 완료</p>
                    <p className="text-xs text-gray-500">{memberData.survey.submissionDate || '완료됨'}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-indigo-600">완료</span>
              </div>
            )}
            {workoutData.length > 0 && (
              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <ActivitySquare className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">운동일지 기록</p>
                    <p className="text-xs text-gray-500">{workoutData.length}건의 기록</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-amber-600">{workoutData.length}회</span>
              </div>
            )}
            {inbodyData.length === 0 && !memberData.survey && workoutData.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-8">아직 활동 기록이 없습니다.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
