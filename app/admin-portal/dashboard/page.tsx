'use client'

import { useState, useEffect } from 'react'
import { 
  Users, 
  UserCog, 
  Calendar, 
  TrendingUp, 
  DollarSign,
  Activity,
  ChevronRight
} from 'lucide-react'
import Link from 'next/link'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalCoaches: 0,
    todaySessions: 0,
    monthlyRevenue: 0,
    activeMembers: 0,
    newMembersThisMonth: 0
  })

  const [recentMembers, setRecentMembers] = useState<any[]>([])
  const [recentCoaches, setRecentCoaches] = useState<any[]>([])

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = () => {
    const members = JSON.parse(localStorage.getItem('members') || '[]')
    const coaches = JSON.parse(localStorage.getItem('coaches') || '[]')
    const sessions = JSON.parse(localStorage.getItem('sessions') || '[]')
    
    const today = new Date().toISOString().split('T')[0]
    const todaySessions = sessions.filter((s: any) => s.date === today)
    
    const thisMonth = new Date().getMonth()
    const newMembersThisMonth = members.filter((m: any) => {
      if (!m.createdAt) return false
      const memberDate = new Date(m.createdAt)
      return memberDate.getMonth() === thisMonth
    }).length

    setStats({
      totalMembers: members.length,
      totalCoaches: coaches.length,
      todaySessions: todaySessions.length,
      monthlyRevenue: 0, // 추후 계산 로직 추가
      activeMembers: members.filter((m: any) => m.status === 'active').length,
      newMembersThisMonth
    })

    setRecentMembers(members.slice(-5).reverse())
    setRecentCoaches(coaches.slice(-5).reverse())
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">관리자 대시보드</h1>
            <p className="text-sm text-gray-600 mt-1">헬스장 전체 현황을 한눈에 확인하세요</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">전체 회원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalMembers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  이번 달 신규: +{stats.newMembersThisMonth}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">등록된 코치</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalCoaches}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <UserCog className="w-6 h-6 text-purple-600" />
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
                <p className="text-sm font-medium text-gray-600">활성 회원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeMembers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  전체의 {stats.totalMembers > 0 ? Math.round((stats.activeMembers / stats.totalMembers) * 100) : 0}%
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">이번 달 매출</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.monthlyRevenue.toLocaleString()}원
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">성장률</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.newMembersThisMonth > 0 ? '+' : ''}{stats.newMembersThisMonth}
                </p>
                <p className="text-xs text-gray-500 mt-1">이번 달 신규 회원</p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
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
                href="/admin-portal/members"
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
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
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
                  <Users className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>등록된 회원이 없습니다</p>
                </div>
              )}
            </div>
          </div>

          {/* 등록된 코치 */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">등록된 코치</h2>
              <Link
                href="/admin-portal/coaches"
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
              >
                전체 보기
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentCoaches.length > 0 ? (
                recentCoaches.map((coach: any) => (
                  <div
                    key={coach.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <UserCog className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{coach.name}</p>
                        <p className="text-sm text-gray-600">{coach.email || coach.phone}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      coach.status === 'active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {coach.status === 'active' ? '활성' : '비활성'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <UserCog className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>등록된 코치가 없습니다</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

