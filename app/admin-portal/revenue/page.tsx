'use client'

import { useState, useEffect } from 'react'
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  CreditCard,
  Filter,
  Download
} from 'lucide-react'

export default function RevenuePage() {
  const [revenueData, setRevenueData] = useState<any[]>([])
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7))
  const [stats, setStats] = useState({
    totalRevenue: 0,
    monthlyRevenue: 0,
    averageRevenue: 0,
    transactions: 0
  })

  useEffect(() => {
    loadRevenueData()
  }, [filterMonth])

  const loadRevenueData = () => {
    // 실제로는 결제 데이터에서 가져와야 함
    const sessions = JSON.parse(localStorage.getItem('sessions') || '[]')
    const members = JSON.parse(localStorage.getItem('members') || '[]')
    
    // 간단한 매출 계산 (PT 1회당 5만원 가정)
    const selectedMonth = new Date(filterMonth + '-01')
    const monthlySessions = sessions.filter((s: any) => {
      if (!s.date) return false
      const sessionDate = new Date(s.date)
      return sessionDate.getMonth() === selectedMonth.getMonth() && 
             sessionDate.getFullYear() === selectedMonth.getFullYear()
    })

    const monthlyRevenue = monthlySessions.length * 50000
    const totalRevenue = sessions.length * 50000

    // 회원 등록비 (신규 회원당 10만원 가정)
    const newMembersThisMonth = members.filter((m: any) => {
      if (!m.createdAt) return false
      const memberDate = new Date(m.createdAt)
      return memberDate.getMonth() === selectedMonth.getMonth() && 
             memberDate.getFullYear() === selectedMonth.getFullYear()
    }).length

    const registrationRevenue = newMembersThisMonth * 100000
    const totalMonthlyRevenue = monthlyRevenue + registrationRevenue

    setStats({
      totalRevenue,
      monthlyRevenue: totalMonthlyRevenue,
      averageRevenue: monthlySessions.length > 0 ? totalMonthlyRevenue / monthlySessions.length : 0,
      transactions: monthlySessions.length + newMembersThisMonth
    })

    // 일별 매출 데이터 생성
    const dailyData: any = {}
    monthlySessions.forEach((s: any) => {
      const date = s.date
      if (!dailyData[date]) {
        dailyData[date] = { date, ptRevenue: 0, registrationRevenue: 0, count: 0 }
      }
      dailyData[date].ptRevenue += 50000
      dailyData[date].count += 1
    })

    members.forEach((m: any) => {
      if (!m.createdAt) return
      const memberDate = new Date(m.createdAt).toISOString().split('T')[0]
      if (memberDate.startsWith(filterMonth)) {
        if (!dailyData[memberDate]) {
          dailyData[memberDate] = { date: memberDate, ptRevenue: 0, registrationRevenue: 0, count: 0 }
        }
        dailyData[memberDate].registrationRevenue += 100000
      }
    })

    const sortedData = Object.values(dailyData)
      .sort((a: any, b: any) => a.date.localeCompare(b.date))
      .map((item: any) => ({
        ...item,
        totalRevenue: item.ptRevenue + item.registrationRevenue
      }))

    setRevenueData(sortedData)
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">매출 관리</h1>
              <p className="text-sm text-gray-600 mt-1">매출 현황을 확인하고 관리하세요</p>
            </div>
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50">
              <Download className="w-4 h-4" />
              <span>엑셀 다운로드</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 필터 */}
        <div className="card mb-6">
          <div className="flex items-center space-x-4">
            <Filter className="w-5 h-5 text-gray-400" />
            <label htmlFor="month" className="text-sm font-medium text-gray-700">
              월 선택:
            </label>
            <input
              type="month"
              id="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* 주요 지표 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">이번 달 총 매출</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.monthlyRevenue.toLocaleString()}원
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">전체 누적 매출</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.totalRevenue.toLocaleString()}원
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">평균 거래 금액</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {Math.round(stats.averageRevenue).toLocaleString()}원
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">이번 달 거래 건수</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stats.transactions}건
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* 일별 매출 상세 */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">일별 매출 상세</h2>
          {revenueData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">날짜</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">PT 매출</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">등록비</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">총 매출</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">PT 건수</th>
                  </tr>
                </thead>
                <tbody>
                  {revenueData.map((item: any, index: number) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        {new Date(item.date).toLocaleDateString('ko-KR', {
                          month: 'long',
                          day: 'numeric',
                          weekday: 'short'
                        })}
                      </td>
                      <td className="py-4 px-4 text-right text-gray-900">
                        {item.ptRevenue.toLocaleString()}원
                      </td>
                      <td className="py-4 px-4 text-right text-gray-900">
                        {item.registrationRevenue.toLocaleString()}원
                      </td>
                      <td className="py-4 px-4 text-right font-semibold text-gray-900">
                        {item.totalRevenue.toLocaleString()}원
                      </td>
                      <td className="py-4 px-4 text-right text-gray-600">
                        {item.count}건
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 font-semibold">
                    <td className="py-4 px-4">합계</td>
                    <td className="py-4 px-4 text-right">
                      {revenueData.reduce((sum, item) => sum + item.ptRevenue, 0).toLocaleString()}원
                    </td>
                    <td className="py-4 px-4 text-right">
                      {revenueData.reduce((sum, item) => sum + item.registrationRevenue, 0).toLocaleString()}원
                    </td>
                    <td className="py-4 px-4 text-right">
                      {revenueData.reduce((sum, item) => sum + item.totalRevenue, 0).toLocaleString()}원
                    </td>
                    <td className="py-4 px-4 text-right">
                      {revenueData.reduce((sum, item) => sum + item.count, 0)}건
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">선택한 월의 매출 데이터가 없습니다</p>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

