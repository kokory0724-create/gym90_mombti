'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  User, 
  Phone, 
  Calendar, 
  Scale, 
  Activity, 
  FileText,
  Edit,
  Plus,
  ArrowLeft,
  Brain,
  Heart,
  TrendingUp,
  Trash2
} from 'lucide-react'
import Link from 'next/link'
import { calculateMombTiScores, generateMombTiCode, generateGuideMessage, mombTiGuides } from '@/lib/mombTiGuides'

type TabType = 'info' | 'survey' | 'mombTi' | 'workout' | 'condition' | 'inbody' | 'moraphit'

export default function MemberDetailPage() {
  const params = useParams()
  const router = useRouter()
  const memberId = parseInt(params.id as string)
  
  const [member, setMember] = useState<any>(null)
  const [inbodyData, setInbodyData] = useState<any[]>([])
  const [workoutData, setWorkoutData] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<TabType>('info')
  const [mombTiCode, setMombTiCode] = useState<string>('')
  const [mombTiScores, setMombTiScores] = useState<any>(null)
  const [guideMessage, setGuideMessage] = useState<{ improvement: string; exerciseGuide: string } | null>(null)
  const [moraphitData, setMoraphitData] = useState<any[]>([])
  const [surveyList, setSurveyList] = useState<any[]>([])
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null)

  useEffect(() => {
    loadMemberData()
  }, [memberId])

  // 날짜를 YYYY-MM-DD 형식으로 변환하는 함수
  const getDateOnly = (dateString: string | undefined): string | null => {
    if (!dateString) return null
    try {
      // 이미 YYYY-MM-DD 형식인지 확인
      if (typeof dateString === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString
      }
      // ISO 문자열이나 다른 형식인 경우
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return null
      return date.toISOString().split('T')[0]
    } catch {
      return null
    }
  }

  const loadMemberData = () => {
    const members = JSON.parse(localStorage.getItem('members') || '[]')
    const foundMember = members.find((m: any) => m.id === memberId)
    
    if (foundMember) {
      setMember(foundMember)
      
      // 인바디 데이터
      const inbody = JSON.parse(localStorage.getItem(`inbody_${memberId}`) || '[]')
      setInbodyData(inbody)
      
      // 운동 데이터
      const workout = JSON.parse(localStorage.getItem(`workout_${memberId}`) || '[]')
      setWorkoutData(workout)

      // 설문지 목록 로드
      const surveys = JSON.parse(localStorage.getItem(`surveys_${memberId}`) || '[]')
      // 기존 단일 설문지가 있으면 배열로 변환
      if (foundMember.survey && Object.keys(foundMember.survey).length > 0 && surveys.length === 0) {
        surveys.push({
          ...foundMember.survey,
          id: Date.now(),
          submissionDate: foundMember.survey.submissionDate || new Date().toISOString()
        })
        localStorage.setItem(`surveys_${memberId}`, JSON.stringify(surveys))
      }
      // 작성일 기준 내림차순 정렬
      surveys.sort((a: any, b: any) => {
        const dateA = new Date(a.submissionDate || a.createdAt || 0).getTime()
        const dateB = new Date(b.submissionDate || b.createdAt || 0).getTime()
        return dateB - dateA
      })
      setSurveyList(surveys)
      
      // 최신 설문지 선택
      if (surveys.length > 0) {
        setSelectedSurvey(surveys[0])
      }

      // 모라핏 데이터 (localStorage에서 가져오기)
      const storedMoraphit = localStorage.getItem(`moraphit_${memberId}`)
      let moraphitRecords: any[] = []
      
      if (storedMoraphit) {
        try {
          const parsed = JSON.parse(storedMoraphit)
          // 배열인지 확인하고, 객체인 경우 배열로 변환
          if (Array.isArray(parsed)) {
            moraphitRecords = parsed
          } else if (parsed && typeof parsed === 'object') {
            // 기존 단일 객체 형식을 배열로 변환
            moraphitRecords = [parsed]
          }
        } catch (error) {
          console.error('모라핏 데이터 파싱 오류:', error)
          moraphitRecords = []
        }
      }
      
      setMoraphitData(moraphitRecords)

      // 같은 날짜의 인바디, 모라핏, 설문지 매칭
      const matchedSets: Array<{
        date: string
        survey: any
        inbody: any
        moraphit: any
      }> = []

      // 디버깅: 모든 데이터 확인
      console.log('📊 데이터 확인:', {
        surveys: surveys.map((s: any) => ({
          id: s.id,
          submissionDate: s.submissionDate,
          createdAt: s.createdAt,
          dateOnly: getDateOnly(s.submissionDate || s.createdAt)
        })),
        inbody: inbody.map((ib: any) => ({
          id: ib.id,
          date: ib.date,
          dateOnly: getDateOnly(ib.date)
        })),
        moraphit: moraphitRecords.map((mp: any) => ({
          id: mp.id,
          date: mp.date,
          dateOnly: getDateOnly(mp.date)
        }))
      })

      // 모든 설문지에 대해 매칭 시도
      surveys.forEach((survey: any) => {
        const surveyDate = getDateOnly(survey.submissionDate || survey.createdAt)
        if (!surveyDate) {
          console.log('⚠️ 설문지 날짜 없음:', survey)
          return
        }

        // 같은 날짜의 인바디 찾기
        const matchedInbody = inbody.find((ib: any) => {
          const inbodyDate = getDateOnly(ib.date)
          return inbodyDate === surveyDate
        })

        // 같은 날짜의 모라핏 찾기
        const matchedMoraphit = moraphitRecords.find((mp: any) => {
          const moraphitDate = getDateOnly(mp.date)
          return moraphitDate === surveyDate
        })

        console.log(`🔍 매칭 시도 (설문지 날짜: ${surveyDate}):`, {
          matchedInbody: !!matchedInbody,
          matchedMoraphit: !!matchedMoraphit
        })

        // 세 가지가 모두 있으면 매칭 세트로 추가
        if (matchedInbody && matchedMoraphit) {
          matchedSets.push({
            date: surveyDate,
            survey,
            inbody: matchedInbody,
            moraphit: matchedMoraphit
          })
          console.log('✅ 매칭 성공:', surveyDate)
        }
      })

      // 매칭된 세트가 있으면 최신 날짜의 세트로 몸BTI 계산
      if (matchedSets.length > 0) {
        // 날짜 기준 내림차순 정렬 (최신이 먼저)
        matchedSets.sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime()
        })

        const latestMatchedSet = matchedSets[0]
        const inbodyScore = latestMatchedSet.inbody.inbodyScore || 0
        const moraphitScore = latestMatchedSet.moraphit.score || 0

        console.log('✅ 매칭된 세트로 몸BTI 계산:', {
          date: latestMatchedSet.date,
          inbodyScore,
          moraphitScore,
          survey: latestMatchedSet.survey
        })

        // 점수 계산
        const scores = calculateMombTiScores(latestMatchedSet.survey, inbodyScore, moraphitScore)
        setMombTiScores(scores)

        // 코드 생성
        const code = generateMombTiCode(scores)
        setMombTiCode(code)

        console.log('📊 계산된 점수와 코드:', { scores, code })

        // 가이드 멘트 생성
        const guide = generateGuideMessage(code, { ...foundMember, survey: latestMatchedSet.survey })
        console.log('가이드 멘트 생성:', { 
          code, 
          guide, 
          improvement: guide?.improvement,
          exerciseGuide: guide?.exerciseGuide,
          hasImprovement: !!guide?.improvement,
          hasExerciseGuide: !!guide?.exerciseGuide,
          matchedSet: latestMatchedSet 
        })
        
        // 가이드가 제대로 생성되었는지 확인
        if (!guide || !guide.improvement || !guide.exerciseGuide) {
          console.error('⚠️ 가이드 생성 실패:', {
            code,
            guide,
            baseGuide: mombTiGuides[code],
            hasGuide: !!guide,
            hasImprovement: !!guide?.improvement,
            hasExerciseGuide: !!guide?.exerciseGuide
          })
        } else {
          console.log('✅ 가이드 생성 성공:', {
            improvementLength: guide.improvement.length,
            exerciseGuideLength: guide.exerciseGuide.length
          })
        }
        
        // 가이드 메시지 설정 (항상 설정하여 상태 업데이트)
        setGuideMessage(guide)
        console.log('📝 guideMessage 상태 업데이트 완료')
      } else {
        // 매칭된 세트가 없으면 초기화
        console.log('❌ 매칭된 세트가 없습니다. 날짜가 일치하는 기록이 필요합니다.')
        setMombTiScores(null)
        setMombTiCode(null)
        setGuideMessage(null)
      }
    }
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">회원 정보를 찾을 수 없습니다.</p>
          <Link
            href="/coach-portal/members"
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            회원 목록으로 돌아가기
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/coach-portal/members"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{member.name}님 상세 정보</h1>
                <p className="text-sm text-gray-600 mt-1">회원 정보 및 기록을 확인하세요</p>
              </div>
            </div>
            <Link
              href={`/coach-portal/members/${memberId}/edit`}
              className="btn-primary flex items-center space-x-2"
            >
              <Edit className="w-4 h-4" />
              <span>정보 수정</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 탭 메뉴 */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('info')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'info'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>회원 정보</span>
            </button>
            <button
              onClick={() => setActiveTab('survey')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'survey'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>전체 설문지</span>
            </button>
            <button
              onClick={() => setActiveTab('mombTi')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'mombTi'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>몸BTI 분석</span>
            </button>
            <button
              onClick={() => setActiveTab('workout')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'workout'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>운동일지</span>
            </button>
            <button
              onClick={() => setActiveTab('condition')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'condition'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>컨디션 확인</span>
            </button>
            <button
              onClick={() => setActiveTab('inbody')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'inbody'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>인바디</span>
            </button>
            <button
              onClick={() => setActiveTab('moraphit')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'moraphit'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>모라핏</span>
            </button>
          </div>
        </div>

        {/* 탭 컨텐츠 */}
        <div className="card">
          {/* 회원 정보 탭 */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">회원 정보</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">이름</p>
                    <p className="font-medium text-gray-900">{member.name}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">전화번호</p>
                    <p className="font-medium text-gray-900">{member.phone}</p>
                  </div>
                </div>
                {member.email && (
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">이메일</p>
                      <p className="font-medium text-gray-900">{member.email}</p>
                    </div>
                  </div>
                )}
                {/* PT/SPT 선택 */}
                {member.status !== 'consultation' && (
                  <div className="flex items-center space-x-3">
                    <Activity className="w-5 h-5 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-2">회원 유형</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            const members = JSON.parse(localStorage.getItem('members') || '[]')
                            const memberIndex = members.findIndex((m: any) => m.id === memberId)
                            if (memberIndex !== -1) {
                              members[memberIndex].membershipType = 'PT'
                              localStorage.setItem('members', JSON.stringify(members))
                              loadMemberData()
                            }
                          }}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            member.membershipType === 'PT'
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          PT 회원
                        </button>
                        <button
                          onClick={() => {
                            const members = JSON.parse(localStorage.getItem('members') || '[]')
                            const memberIndex = members.findIndex((m: any) => m.id === memberId)
                            if (memberIndex !== -1) {
                              members[memberIndex].membershipType = 'SPT'
                              localStorage.setItem('members', JSON.stringify(members))
                              loadMemberData()
                            }
                          }}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            member.membershipType === 'SPT'
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          SPT 회원
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">등록일</p>
                    <p className="font-medium text-gray-900">
                      {member.createdAt 
                        ? new Date(member.createdAt).toLocaleDateString('ko-KR')
                        : '-'}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">상태</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium inline-block ${
                    member.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {member.status === 'active' ? '활성' : '비활성'}
                  </span>
                </div>
                {member.notes && (
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-600 mb-1">메모</p>
                    <p className="font-medium text-gray-900">{member.notes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 전체 설문지 탭 */}
          {activeTab === 'survey' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">전체 설문지</h2>
              {surveyList.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* 설문지 목록 */}
                  <div className="lg:col-span-1">
                    <div className="card">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">설문지 목록</h3>
                      <div className="space-y-2 max-h-[600px] overflow-y-auto">
                        {surveyList.map((survey: any, index: number) => (
                          <div
                            key={survey.id || index}
                            className={`w-full p-4 rounded-lg border-2 transition-colors ${
                              selectedSurvey?.id === survey.id || (!selectedSurvey?.id && index === 0)
                                ? 'border-indigo-500 bg-indigo-50'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            <button
                              onClick={() => setSelectedSurvey(survey)}
                              className="w-full text-left"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-gray-900">
                                  설문지 #{surveyList.length - index}
                                </span>
                                {index === 0 && (
                                  <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                                    최신
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-600">
                                {survey.submissionDate 
                                  ? new Date(survey.submissionDate).toLocaleDateString('ko-KR', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })
                                  : '날짜 없음'}
                              </p>
                            </button>
                            <div className="flex items-center justify-end space-x-2 mt-2 pt-2 border-t border-gray-200">
                              <Link
                                href={`/coach-portal/members/${memberId}/survey/${survey.id || index}/edit`}
                                className="inline-flex items-center px-2 py-1 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded transition-colors"
                              >
                                <Edit className="w-3 h-3 mr-1" />
                                수정
                              </Link>
                              <button
                                onClick={() => {
                                  if (confirm('이 설문지를 삭제하시겠습니까?')) {
                                    const surveys = JSON.parse(localStorage.getItem(`surveys_${memberId}`) || '[]')
                                    const filtered = surveys.filter((s: any, i: number) => 
                                      (s.id || i) !== (survey.id || index)
                                    )
                                    localStorage.setItem(`surveys_${memberId}`, JSON.stringify(filtered))
                                    loadMemberData()
                                    if (filtered.length > 0) {
                                      setSelectedSurvey(filtered[0])
                                    } else {
                                      setSelectedSurvey(null)
                                    }
                                    alert('설문지가 삭제되었습니다.')
                                  }
                                }}
                                className="inline-flex items-center px-2 py-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                              >
                                <Trash2 className="w-3 h-3 mr-1" />
                                삭제
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 설문지 상세 내용 */}
                  <div className="lg:col-span-2">
                    {selectedSurvey ? (
                      <div className="card">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-5 h-5 text-indigo-600" />
                            <h3 className="text-lg font-semibold text-gray-900">몸BTI 설문지</h3>
                          </div>
                          {selectedSurvey.submissionDate && (
                            <div className="text-sm text-gray-600">
                              작성일: {new Date(selectedSurvey.submissionDate).toLocaleDateString('ko-KR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                weekday: 'long'
                              })}
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-6">
                          {/* 1. 회원이름 확인 */}
                          {selectedSurvey.nameConfirmed && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">✅ 1. 회원이름 확인</p>
                              <p className="text-gray-900">{selectedSurvey.nameConfirmed === 'Y' ? 'Y (예)' : 'N (아니오)'}</p>
                            </div>
                          )}

                          {/* 2. 성별 */}
                          {selectedSurvey.gender && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">👤 2. 회원 성별</p>
                              <p className="text-gray-900">{selectedSurvey.gender === 'male' ? '남성' : '여성'}</p>
                            </div>
                          )}

                          {/* 3. 생년월일 */}
                          {selectedSurvey.birthDate && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">📅 3. 회원 생년월일</p>
                              <p className="text-gray-900">
                                {new Date(selectedSurvey.birthDate).toLocaleDateString('ko-KR')}
                              </p>
                            </div>
                          )}

                          {/* 4. 핸드폰 번호 */}
                          {member.phone && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">📱 4. 회원 핸드폰 번호</p>
                              <p className="text-gray-900">{member.phone}</p>
                            </div>
                          )}

                          {/* 5. 운동 경험 */}
                          {selectedSurvey.exerciseExperience && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">💪 5. 운동 경험</p>
                              <p className="text-gray-900">{selectedSurvey.exerciseExperience}</p>
                            </div>
                          )}

                          {/* 6. 운동 목적 */}
                          {selectedSurvey.exerciseGoal && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">🎯 6. 운동 목적</p>
                              <p className="text-gray-900">{selectedSurvey.exerciseGoal}</p>
                            </div>
                          )}

                          {/* 7. 일주일 신체활동 */}
                          {selectedSurvey.weeklyActivity && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">🏃 7. 일주일에 몇 번 신체활동(운동)을 하나요?</p>
                              <p className="text-gray-900">
                                {selectedSurvey.weeklyActivity}점 
                                {selectedSurvey.weeklyActivity === '1' && ' (거의 하지 않는다)'}
                                {selectedSurvey.weeklyActivity === '3' && ' (가끔한다)'}
                                {selectedSurvey.weeklyActivity === '5' && ' (규칙적으로 한다)'}
                              </p>
                            </div>
                          )}

                          {/* 8. 활동 강도 */}
                          {selectedSurvey.activityIntensity && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">⚡ 8. 주로 어떤 강도의 신체활동을 하나요?</p>
                              <p className="text-gray-900">
                                {selectedSurvey.activityIntensity}점
                                {selectedSurvey.activityIntensity === '1' && ' (가벼운 활동)'}
                                {selectedSurvey.activityIntensity === '3' && ' (중간 강도 활동)'}
                                {selectedSurvey.activityIntensity === '5' && ' (높은 강도 활동)'}
                              </p>
                            </div>
                          )}

                          {/* 9. 운동 의지 */}
                          {selectedSurvey.exerciseWill && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">🔥 9. 나는 운동을 꾸준히 이어가려는 의지와 계획을 가지고 있다.</p>
                              <p className="text-gray-900">
                                {selectedSurvey.exerciseWill}점
                                {selectedSurvey.exerciseWill === '1' && ' (전혀 그렇지 않다)'}
                                {selectedSurvey.exerciseWill === '3' && ' (보통이다)'}
                                {selectedSurvey.exerciseWill === '5' && ' (매우 그렇다)'}
                              </p>
                            </div>
                          )}

                          {/* 10. 식사 횟수 */}
                          {selectedSurvey.dailyMeals && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">🍽️ 10. 하루 몇 번의 식사를 하시나요?</p>
                              <p className="text-gray-900">
                                {selectedSurvey.dailyMeals}점
                                {selectedSurvey.dailyMeals === '1' && ' (1회 미만)'}
                                {selectedSurvey.dailyMeals === '3' && ' (2회)'}
                                {selectedSurvey.dailyMeals === '5' && ' (3회 이상 규칙적)'}
                              </p>
                            </div>
                          )}

                          {/* 11. 균형 잡힌 식단 */}
                          {selectedSurvey.balancedDiet && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">🥗 11. 균형 잡힌 식단(탄수화물, 단백질, 지방 고른 식사)를 얼마나 실천하시나요?</p>
                              <p className="text-gray-900">
                                {selectedSurvey.balancedDiet}점
                                {selectedSurvey.balancedDiet === '1' && ' (거의 안함)'}
                                {selectedSurvey.balancedDiet === '3' && ' (때때로)'}
                                {selectedSurvey.balancedDiet === '5' && ' (거의 항상)'}
                              </p>
                            </div>
                          )}

                          {/* 12. 수면 시간 */}
                          {selectedSurvey.sleepHours && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">😴 12. 하루 평균 몇 시간 동안 수면을 취하시나요?</p>
                              <p className="text-gray-900">
                                {selectedSurvey.sleepHours}점
                                {selectedSurvey.sleepHours === '1' && ' (4시간 이하)'}
                                {selectedSurvey.sleepHours === '3' && ' (5~6시간)'}
                                {selectedSurvey.sleepHours === '5' && ' (7시간 이상)'}
                              </p>
                            </div>
                          )}

                          {/* 13. 수면의 질 */}
                          {selectedSurvey.sleepQuality && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">🌙 13. 수면 중 자주 깨어나거나, 뒤척이거나, 꿈이 많으신가요?</p>
                              <p className="text-gray-900">
                                {selectedSurvey.sleepQuality}점
                                {selectedSurvey.sleepQuality === '1' && ' (뒤척이고 자주 깸)'}
                                {selectedSurvey.sleepQuality === '3' && ' (가끔 깨어나지만 다시 잠듬)'}
                                {selectedSurvey.sleepQuality === '5' && ' (매우 잘 잠)'}
                              </p>
                            </div>
                          )}

                          {/* 14. 기타 특이사항 */}
                          {selectedSurvey.specialNotes && (
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <p className="text-sm font-medium text-gray-700 mb-1">📝 14. 기타 특이사항</p>
                              <p className="text-gray-900 whitespace-pre-line">{selectedSurvey.specialNotes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="card text-center py-12 text-gray-500">
                        <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                        <p>설문지를 선택해주세요</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>설문이 완료되지 않았습니다</p>
                </div>
              )}
            </div>
          )}

          {/* 몸BTI 분석 탭 */}
          {activeTab === 'mombTi' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">몸BTI 분석</h2>
              {mombTiCode ? (
                <div className="space-y-6">
                  {/* 몸BTI 코드 표시 */}
                  {mombTiCode && (
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-8 rounded-2xl text-white text-center">
                      <div className="flex items-center justify-center space-x-3 mb-4">
                        <Brain className="w-8 h-8" />
                        <h3 className="text-2xl font-bold">당신의 몸BTI</h3>
                      </div>
                      <div className="text-6xl font-bold mb-2">{mombTiCode}</div>
                      <p className="text-indigo-100">개인 맞춤 건강 분석 결과</p>
                    </div>
                  )}

                  {/* 점수 상세 */}
                  {mombTiScores && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
                        <p className="text-sm text-gray-600 mb-1">인바디 점수</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {Math.round(mombTiScores.inbody)}점
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {mombTiScores.inbody >= 75 ? 'E' : 'I'}
                        </p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-xl border-2 border-green-200">
                        <p className="text-sm text-gray-600 mb-1">신체활동 점수</p>
                        <p className="text-2xl font-bold text-green-600">
                          {Math.round(mombTiScores.physicalActivity)}점
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {mombTiScores.physicalActivity >= 75 ? 'N' : 'S'}
                        </p>
                      </div>
                      <div className="p-4 bg-yellow-50 rounded-xl border-2 border-yellow-200">
                        <p className="text-sm text-gray-600 mb-1">식습관 점수</p>
                        <p className="text-2xl font-bold text-yellow-600">
                          {Math.round(mombTiScores.diet)}점
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {mombTiScores.diet >= 75 ? 'F' : 'T'}
                        </p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-xl border-2 border-purple-200">
                        <p className="text-sm text-gray-600 mb-1">수면의 질</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {Math.round(mombTiScores.sleep)}점
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {mombTiScores.sleep >= 75 ? 'J' : 'P'}
                        </p>
                      </div>
                      <div className="p-4 bg-pink-50 rounded-xl border-2 border-pink-200">
                        <p className="text-sm text-gray-600 mb-1">움직임 테스트</p>
                        <p className="text-2xl font-bold text-pink-600">
                          {Math.round(mombTiScores.movement)}점
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {mombTiScores.movement >= 75 ? 'A' : 'Z'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 가이드 멘트 */}
                  {mombTiCode && mombTiScores ? (
                    guideMessage && guideMessage.improvement && guideMessage.exerciseGuide ? (
                      <div className="space-y-6 mt-6">
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-xl border-l-4 border-emerald-500">
                          <div className="flex items-center space-x-2 mb-3">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                            <h3 className="text-lg font-semibold text-gray-900">1) 개선점</h3>
                          </div>
                          <div className="text-gray-700 leading-relaxed whitespace-pre-line space-y-2">
                            {guideMessage.improvement.split('\n').map((line: string, idx: number) => (
                              <p key={idx}>{line}</p>
                            ))}
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-xl border-l-4 border-amber-500">
                          <div className="flex items-center space-x-2 mb-3">
                            <Activity className="w-5 h-5 text-amber-600" />
                            <h3 className="text-lg font-semibold text-gray-900">2) 운동지침</h3>
                          </div>
                          <div className="text-gray-700 leading-relaxed whitespace-pre-line space-y-2">
                            {guideMessage.exerciseGuide.split('\n').map((line: string, idx: number) => (
                              <p key={idx}>{line}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg mt-6">
                        <p className="text-yellow-800 mb-2">가이드 멘트를 생성하는 중입니다...</p>
                        <p className="text-xs text-yellow-700">
                          코드: {mombTiCode}, 가이드: {guideMessage ? '있음' : '없음'}
                        </p>
                      </div>
                    )
                  ) : null}

                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Brain className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium mb-2">몸BTI 분석을 할 수 없습니다</p>
                  <p className="text-sm mb-4">인바디, 모라핏, 설문지의 날짜가 일치하는 기록이 필요합니다.</p>
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left max-w-2xl mx-auto">
                    <p className="text-sm font-medium text-yellow-800 mb-2">📋 현재 상태:</p>
                    <div className="text-xs text-yellow-700 space-y-1 mb-3">
                      <p>• 설문지: {surveyList.length}개</p>
                      <p>• 인바디 기록: {inbodyData.length}개</p>
                      <p>• 모라핏 기록: {moraphitData.length}개</p>
                    </div>
                    <p className="text-sm font-medium text-yellow-800 mb-2">📋 필요한 작업:</p>
                    <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                      <li>같은 날짜에 인바디 측정 기록 추가</li>
                      <li>같은 날짜에 모라핏 측정 기록 추가</li>
                      <li>같은 날짜에 설문지 작성</li>
                    </ul>
                    <p className="text-xs text-yellow-600 mt-3">💡 세 가지 기록의 날짜가 모두 일치해야 몸BTI 분석이 가능합니다. 브라우저 콘솔(F12)에서 날짜 매칭 정보를 확인할 수 있습니다.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 운동일지 탭 */}
          {activeTab === 'workout' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">운동일지</h2>
                <Link
                  href={`/coach-portal/members/${memberId}/workout/new`}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>운동 기록 추가</span>
                </Link>
              </div>
              {workoutData.length > 0 ? (
                <div className="space-y-4">
                  {workoutData.map((record: any, index: number) => (
                    <div
                      key={index}
                      className="p-6 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-semibold text-lg text-gray-900">
                          {record.date 
                            ? new Date(record.date).toLocaleDateString('ko-KR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                weekday: 'long'
                              })
                            : '-'}
                        </span>
                        {record.duration && (
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                            {record.duration}분
                          </span>
                        )}
                      </div>
                      {record.exercises && record.exercises.length > 0 && (
                        <div className="space-y-3">
                          {record.exercises.map((exercise: any, idx: number) => (
                            <div key={idx} className="p-3 bg-white rounded-lg">
                              <p className="font-medium text-gray-900 mb-1">{exercise.name}</p>
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span>{exercise.sets}세트</span>
                                <span>× {exercise.reps}회</span>
                                {exercise.weight && <span>{exercise.weight}kg</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {record.notes && (
                        <div className="mt-4 p-3 bg-white rounded-lg">
                          <p className="text-sm text-gray-600">{record.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Activity className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>운동 기록이 없습니다</p>
                  <Link
                    href={`/coach-portal/members/${memberId}/workout/new`}
                    className="mt-4 inline-block text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    첫 운동 기록을 추가해보세요
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* 컨디션 확인 탭 */}
          {activeTab === 'condition' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">컨디션 확인</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-red-50 rounded-xl">
                  <div className="flex items-center space-x-3 mb-3">
                    <Heart className="w-6 h-6 text-red-600" />
                    <h3 className="text-lg font-semibold text-gray-900">오늘의 컨디션</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">회원의 오늘 컨디션을 기록하세요</p>
                  <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                    컨디션 기록하기
                  </button>
                </div>
                <div className="p-6 bg-blue-50 rounded-xl">
                  <div className="flex items-center space-x-3 mb-3">
                    <Calendar className="w-6 h-6 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">최근 컨디션</h3>
                  </div>
                  <p className="text-sm text-gray-600">최근 기록된 컨디션 정보가 표시됩니다</p>
                </div>
              </div>
              <div className="p-6 bg-gray-50 rounded-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">컨디션 히스토리</h3>
                <div className="text-center py-8 text-gray-500">
                  <Heart className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>컨디션 기록이 없습니다</p>
                </div>
              </div>
            </div>
          )}

          {/* 인바디 탭 */}
          {activeTab === 'inbody' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">인바디 기록</h2>
                <Link
                  href={`/coach-portal/members/${memberId}/inbody/new`}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>인바디 기록 추가</span>
                </Link>
              </div>
              {inbodyData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">날짜</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">체중</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">체지방률</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">골격근량</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">BMI</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-700">작업</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inbodyData.map((record: any, index: number) => (
                        <tr key={record.id || index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            {record.date 
                              ? new Date(record.date).toLocaleDateString('ko-KR')
                              : '-'}
                          </td>
                          <td className="py-4 px-4 text-right font-medium">{record.weight || '-'}kg</td>
                          <td className="py-4 px-4 text-right">{record.bodyFatRate || '-'}%</td>
                          <td className="py-4 px-4 text-right">{record.muscleMass || '-'}kg</td>
                          <td className="py-4 px-4 text-right">{record.bmi || '-'}</td>
                          <td className="py-4 px-4 text-center">
                            <div className="flex items-center justify-center space-x-2">
                              <Link
                                href={`/coach-portal/members/${memberId}/inbody/${record.id || index}/edit`}
                                className="inline-flex items-center px-3 py-1.5 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                수정
                              </Link>
                              <button
                                onClick={() => {
                                  if (confirm('이 인바디 기록을 삭제하시겠습니까?')) {
                                    const inbodyData = JSON.parse(localStorage.getItem(`inbody_${memberId}`) || '[]')
                                    const filtered = inbodyData.filter((r: any, i: number) => 
                                      (r.id || i) !== (record.id || index)
                                    )
                                    localStorage.setItem(`inbody_${memberId}`, JSON.stringify(filtered))
                                    loadMemberData()
                                    alert('인바디 기록이 삭제되었습니다.')
                                  }
                                }}
                                className="inline-flex items-center px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                삭제
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Scale className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>인바디 기록이 없습니다</p>
                  <Link
                    href={`/coach-portal/members/${memberId}/inbody/new`}
                    className="mt-4 inline-block text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    첫 인바디 기록을 추가해보세요
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* 모라핏 탭 */}
          {activeTab === 'moraphit' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">모라핏 기록</h2>
                <Link
                  href={`/coach-portal/members/${memberId}/moraphit/new`}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>모라핏 기록 추가</span>
                </Link>
              </div>
              {moraphitData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">날짜</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">움직임 테스트 점수</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">등급</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-700">작업</th>
                      </tr>
                    </thead>
                    <tbody>
                      {moraphitData.map((record: any, index: number) => (
                        <tr key={record.id || index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            {record.date 
                              ? new Date(record.date).toLocaleDateString('ko-KR')
                              : '-'}
                          </td>
                          <td className="py-4 px-4 text-right font-medium">
                            {record.score || '-'}점
                          </td>
                          <td className="py-4 px-4 text-right">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              (record.score || 0) >= 75 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-orange-100 text-orange-700'
                            }`}>
                              {(record.score || 0) >= 75 ? 'A' : 'Z'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <div className="flex items-center justify-center space-x-2">
                              <Link
                                href={`/coach-portal/members/${memberId}/moraphit/${record.id || index}/edit`}
                                className="inline-flex items-center px-3 py-1.5 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                수정
                              </Link>
                              <button
                                onClick={() => {
                                  if (confirm('이 모라핏 기록을 삭제하시겠습니까?')) {
                                    const moraphitData = JSON.parse(localStorage.getItem(`moraphit_${memberId}`) || '[]')
                                    const filtered = moraphitData.filter((r: any, i: number) => 
                                      (r.id || i) !== (record.id || index)
                                    )
                                    localStorage.setItem(`moraphit_${memberId}`, JSON.stringify(filtered))
                                    loadMemberData()
                                    alert('모라핏 기록이 삭제되었습니다.')
                                  }
                                }}
                                className="inline-flex items-center px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                삭제
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p>모라핏 기록이 없습니다</p>
                  <Link
                    href={`/coach-portal/members/${memberId}/moraphit/new`}
                    className="mt-4 inline-block text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    첫 모라핏 기록을 추가해보세요
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                  <TrendingUp className="w-8 h-8 text-purple-600 mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">전체 진행률</h3>
                  <p className="text-3xl font-bold text-purple-600">0%</p>
                </div>
                <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
                  <Activity className="w-8 h-8 text-blue-600 mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">운동 달성률</h3>
                  <p className="text-3xl font-bold text-blue-600">0%</p>
                </div>
                <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                  <Scale className="w-8 h-8 text-green-600 mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">목표 달성률</h3>
                  <p className="text-3xl font-bold text-green-600">0%</p>
                </div>
              </div>
              <div className="p-6 bg-gray-50 rounded-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">모라핏 상세 정보</h3>
                <p className="text-gray-600">회원의 운동 및 목표 달성 현황을 종합적으로 분석한 모라핏 정보가 표시됩니다.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

