'use client'

import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  DollarSign, 
  Activity,
  BarChart3,
  PieChart
} from 'lucide-react'

export default function ReportsPage() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    newMembersThisMonth: 0,
    newMembersLastMonth: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalSessions: 0,
    monthlySessions: 0
  })

  const [memberGrowth, setMemberGrowth] = useState<any[]>([])
  const [revenueData, setRevenueData] = useState<any[]>([])

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = () => {
    const members = JSON.parse(localStorage.getItem('members') || '[]')
    const sessions = JSON.parse(localStorage.getItem('sessions') || '[]')
    
    const now = new Date()
    const thisMonth = now.getMonth()
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1

    const newMembersThisMonth = members.filter((m: any) => {
      if (!m.createdAt) return false
      const memberDate = new Date(m.createdAt)
      return memberDate.getMonth() === thisMonth && memberDate.getFullYear() === now.getFullYear()
    }).length

    const newMembersLastMonth = members.filter((m: any) => {
      if (!m.createdAt) return false
      const memberDate = new Date(m.createdAt)
      return memberDate.getMonth() === lastMonth && memberDate.getFullYear() === (lastMonth === 11 ? now.getFullYear() - 1 : now.getFullYear())
    }).length

    const monthlySessions = sessions.filter((s: any) => {
      if (!s.date) return false
      const sessionDate = new Date(s.date)
      return sessionDate.getMonth() === thisMonth && sessionDate.getFullYear() === now.getFullYear()
    }).length

    // 간단한 매출 계산 (실제로는 결제 데이터에서 가져와야 함)
    const monthlyRevenue = monthlySessions * 50000 // PT 1회당 5만원 가정

    setStats({
      totalMembers: members.length,
      activeMembers: members.filter((m: any) => m.status === 'active').length,
      newMembersThisMonth,
      newMembersLastMonth,
      totalRevenue: 0, // 추후 계산
      monthlyRevenue,
      totalSessions: sessions.length,
      monthlySessions
    })

    // 성장 데이터 생성
    const growthData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthMembers = members.filter((m: any) => {
        if (!m.createdAt) return false
        const memberDate = new Date(m.createdAt)
        return memberDate.getMonth() === date.getMonth() && memberDate.getFullYear() === date.getFullYear()
      }).length
      growthData.push({
        month: date.toLocaleDateString('ko-KR', { month: 'short' }),
        count: monthMembers
      })
    }
    setMemberGrowth(growthData)
  }

  const growthRate = stats.newMembersLastMonth > 0
    ? ((stats.newMembersThisMonth - stats.newMembersLastMonth) / stats.newMembersLastMonth * 100).toFixed(1)
    : stats.newMembersThisMonth > 0 ? '100' : '0'

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">통계 및 리포트</h1>
            <p className="text-sm text-gray-600 mt-1">헬스장 운영 현황을 한눈에 확인하세요</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 주요 지표 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">전체 회원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalMembers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  활성: {stats.activeMembers}명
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
                <p className="text-sm font-medium text-gray-600">이번 달 신규 회원</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  +{stats.newMembersThisMonth}
                </p>
                <p className={`text-xs mt-1 ${
                  parseFloat(growthRate) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  전월 대비 {growthRate}%
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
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
                <p className="text-xs text-gray-500 mt-1">
                  PT {stats.monthlySessions}회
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
                <p className="text-sm font-medium text-gray-600">이번 달 PT 일정</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.monthlySessions}</p>
                <p className="text-xs text-gray-500 mt-1">
                  전체: {stats.totalSessions}회
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* 차트 영역 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 회원 성장 추이 */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">회원 성장 추이</h2>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              {memberGrowth.map((item, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="w-20 text-sm text-gray-600">{item.month}</div>
                  <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                    <div
                      className="bg-blue-500 h-full rounded-full flex items-center justify-end pr-2"
                      style={{ width: `${(item.count / Math.max(...memberGrowth.map(m => m.count), 1)) * 100}%` }}
                    >
                      {item.count > 0 && (
                        <span className="text-xs font-medium text-white">{item.count}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 회원 상태 분포 */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">회원 상태 분포</h2>
              <PieChart className="w-5 h-5 text-gray-400" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="font-medium text-gray-900">활성 회원</span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">{stats.activeMembers}</p>
                  <p className="text-sm text-gray-600">
                    {stats.totalMembers > 0 
                      ? Math.round((stats.activeMembers / stats.totalMembers) * 100) 
                      : 0}%
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
                  <span className="font-medium text-gray-900">비활성 회원</span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.totalMembers - stats.activeMembers}
                  </p>
                  <p className="text-sm text-gray-600">
                    {stats.totalMembers > 0 
                      ? Math.round(((stats.totalMembers - stats.activeMembers) / stats.totalMembers) * 100) 
                      : 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 추가 통계 */}
        <div className="card mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">상세 통계</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <Activity className="w-8 h-8 mx-auto text-blue-600 mb-2" />
              <p className="text-sm text-gray-600 mb-1">평균 PT 횟수</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalMembers > 0 
                  ? Math.round(stats.totalSessions / stats.totalMembers) 
                  : 0}회
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <DollarSign className="w-8 h-8 mx-auto text-yellow-600 mb-2" />
              <p className="text-sm text-gray-600 mb-1">회원당 평균 매출</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalMembers > 0 
                  ? Math.round(stats.monthlyRevenue / stats.totalMembers).toLocaleString() 
                  : 0}원
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <TrendingUp className="w-8 h-8 mx-auto text-green-600 mb-2" />
              <p className="text-sm text-gray-600 mb-1">회원 유지율</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalMembers > 0 
                  ? Math.round((stats.activeMembers / stats.totalMembers) * 100) 
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

