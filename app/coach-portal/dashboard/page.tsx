'use client'

import { useState, useEffect } from 'react'
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  Clock, 
  UserCheck, 
  AlertCircle,
  ChevronRight,
  Plus
} from 'lucide-react'
import Link from 'next/link'

export default function CoachDashboardPage() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    todaySessions: 0,
    upcomingSessions: 0,
    activeMembers: 0
  })

  const [recentMembers, setRecentMembers] = useState<any[]>([])
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([])

  useEffect(() => {
    // localStorage에서 데이터 가져오기
    const members = JSON.parse(localStorage.getItem('members') || '[]')
    const sessions = JSON.parse(localStorage.getItem('sessions') || '[]')
    
    const today = new Date().toISOString().split('T')[0]
    const todaySessions = sessions.filter((s: any) => s.date === today)
    const upcoming = sessions
      .filter((s: any) => new Date(s.date) >= new Date(today))
      .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5)

    setStats({
      totalMembers: members.length,
      todaySessions: todaySessions.length,
      upcomingSessions: upcoming.length,
      activeMembers: members.filter((m: any) => m.status === 'active').length
    })

    setRecentMembers(members.slice(-5).reverse())
    setUpcomingSessions(upcoming)
  }, [])

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">코치 대시보드</h1>
              <p className="text-sm text-gray-600 mt-1">회원 관리 및 일정을 한눈에 확인하세요</p>
            </div>
            <Link
              href="/coach-portal/members/new"
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>새 회원 등록</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">전체 회원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalMembers}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">오늘 일정</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.todaySessions}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">예정된 일정</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.upcomingSessions}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">활성 회원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeMembers}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 최근 회원 */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">최근 등록 회원</h2>
              <Link
                href="/coach-portal/members"
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
              >
                전체 보기
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentMembers.length > 0 ? (
                recentMembers.map((member: any) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{member.name}</p>
                        <p className="text-sm text-gray-600">{member.phone}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      member.status === 'active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {member.status === 'active' ? '활성' : '비활성'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>등록된 회원이 없습니다</p>
                </div>
              )}
            </div>
          </div>

          {/* 예정된 일정 */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">예정된 일정</h2>
              <Link
                href="/coach-portal/schedule"
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
              >
                전체 보기
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingSessions.length > 0 ? (
                upcomingSessions.map((session: any) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{session.memberName || '회원'}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(session.date).toLocaleDateString('ko-KR')} {session.time}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      {session.type || 'PT'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>예정된 일정이 없습니다</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

