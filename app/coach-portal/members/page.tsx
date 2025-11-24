'use client'

import { useState, useEffect } from 'react'
import { Users, Search, Plus, Edit, Trash2, Eye, BarChart3, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CoachMembersPage() {
  const router = useRouter()
  const [members, setMembers] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [filterType, setFilterType] = useState<'all' | 'pt-spt' | 'consultation-registered' | 'consultation-pending'>('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = () => {
    const stored = JSON.parse(localStorage.getItem('members') || '[]')
    setMembers(stored)
  }

  const handleDelete = (id: string) => {
    if (confirm('정말 이 회원을 삭제하시겠습니까?')) {
      const updated = members.filter((m: any) => m.id !== id)
      localStorage.setItem('members', JSON.stringify(updated))
      loadMembers()
    }
  }

  const filteredMembers = (() => {
    // 상담 정보 로드
    const consultations = JSON.parse(localStorage.getItem('consultations') || '[]')
    const consultationMemberIds = new Set(consultations.map((c: any) => c.memberId))

    let filtered = members.filter((member: any) => {
      const matchesSearch = 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.phone.includes(searchTerm)
      const matchesStatus = filterStatus === 'all' || member.status === filterStatus
      
      // 회원 유형 필터
      let matchesType = true
      if (filterType === 'pt-spt') {
        // PT/SPT 회원: 상담회원이 아닌 회원
        matchesType = member.status !== 'consultation'
      } else if (filterType === 'consultation-registered') {
        // 상담회원 (등록 완료)
        matchesType = member.status === 'consultation' && consultationMemberIds.has(member.id)
      } else if (filterType === 'consultation-pending') {
        // 상담회원 (등록 미완료)
        matchesType = member.status === 'consultation' && !consultationMemberIds.has(member.id)
      }
      
      return matchesSearch && matchesStatus && matchesType
    })

    // 이름순 정렬
    filtered.sort((a: any, b: any) => {
      const nameA = a.name || ''
      const nameB = b.name || ''
      if (sortOrder === 'asc') {
        return nameA.localeCompare(nameB, 'ko')
      } else {
        return nameB.localeCompare(nameA, 'ko')
      }
    })

    return filtered
  })()

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">회원 관리</h1>
              <p className="text-sm text-gray-600 mt-1">전체 회원을 관리하고 조회하세요</p>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/coach-portal/members/new"
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>PT/SPT회원 등록</span>
              </Link>
              <Link
                href="/coach-portal/members/consultation/new"
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>상담회원 등록</span>
              </Link>
              <Link
                href="/coach-portal/members/consultation/statistics"
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
              >
                <BarChart3 className="w-4 h-4" />
                <span>상담 통계</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 검색 및 필터 */}
        <div className="card mb-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="이름 또는 전화번호로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="px-4 py-2 rounded-xl font-medium transition-colors bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center space-x-2"
                  title="이름순 정렬"
                >
                  {sortOrder === 'asc' ? (
                    <>
                      <ArrowUp className="w-4 h-4" />
                      <span>오름차순</span>
                    </>
                  ) : (
                    <>
                      <ArrowDown className="w-4 h-4" />
                      <span>내림차순</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-2">
                <span className="px-2 py-2 text-sm font-medium text-gray-700">상태:</span>
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterStatus === 'all'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  전체
                </button>
                <button
                  onClick={() => setFilterStatus('active')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterStatus === 'active'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  활성
                </button>
                <button
                  onClick={() => setFilterStatus('inactive')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterStatus === 'inactive'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  비활성
                </button>
              </div>
              <div className="flex gap-2">
                <span className="px-2 py-2 text-sm font-medium text-gray-700">유형:</span>
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterType === 'all'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  전체
                </button>
                <button
                  onClick={() => setFilterType('pt-spt')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterType === 'pt-spt'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  PT/SPT 회원
                </button>
                <button
                  onClick={() => setFilterType('consultation-registered')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterType === 'consultation-registered'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  상담회원(등록완료)
                </button>
                <button
                  onClick={() => setFilterType('consultation-pending')}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                    filterType === 'consultation-pending'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  상담회원(미등록)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 회원 목록 */}
        <div className="card">
          {filteredMembers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">이름</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">전화번호</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">회원 유형</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">등록일</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">상태</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">작업</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member: any) => {
                    // 상담 정보 확인
                    const consultations = JSON.parse(localStorage.getItem('consultations') || '[]')
                    const hasConsultation = consultations.some((c: any) => c.memberId === member.id)
                    const isConsultationMember = member.status === 'consultation'
                    // 상담 정보가 있으면 자동으로 등록완료 상태로 표시
                    const isRegistered = hasConsultation || member.consultationStatus === 'registered'
                    
                    return (
                    <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-900">{member.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{member.phone}</td>
                      <td className="py-4 px-4">
                        {isConsultationMember ? (
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              hasConsultation
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {hasConsultation ? '상담회원(등록완료)' : '상담회원(미등록)'}
                            </span>
                            {!hasConsultation && (
                              <button
                                onClick={() => router.push(`/coach-portal/members/consultation/new?memberId=${member.id}`)}
                                className="px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-xs font-medium"
                              >
                                상담 등록
                              </button>
                            )}
                            {hasConsultation && (
                              <button
                                onClick={() => {
                                  const consultation = consultations.find((c: any) => c.memberId === member.id)
                                  if (consultation) {
                                    alert(`상담 등록일: ${new Date(consultation.createdAt).toLocaleDateString('ko-KR')}\n이용권: ${consultation.membershipType?.join(', ') || '-'}\n등록계기: ${consultation.registrationReason?.join(', ') || '-'}\n운동목적: ${consultation.exerciseGoal?.join(', ') || '-'}`)
                                  }
                                }}
                                className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-xs font-medium"
                              >
                                상담 정보
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            PT/SPT 회원
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {member.createdAt 
                          ? new Date(member.createdAt).toLocaleDateString('ko-KR')
                          : '-'}
                      </td>
                      <td className="py-4 px-4">
                        {member.status === 'consultation' ? (
                          <button
                            onClick={() => {
                              const members = JSON.parse(localStorage.getItem('members') || '[]')
                              const memberIndex = members.findIndex((m: any) => m.id === member.id)
                              if (memberIndex !== -1) {
                                members[memberIndex].consultationStatus = 'registered'
                                localStorage.setItem('members', JSON.stringify(members))
                                loadMembers()
                              }
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                              isRegistered
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                            }`}
                          >
                            {isRegistered ? '등록완료' : '상담'}
                          </button>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            member.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {member.status === 'active' ? '활성' : '비활성'}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => router.push(`/coach-portal/members/${member.id}`)}
                            className="flex items-center space-x-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                          >
                            <Eye className="w-4 h-4" />
                            <span>상세보기</span>
                          </button>
                          <button
                            onClick={() => router.push(`/coach-portal/members/${member.id}/edit`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="수정"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(member.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">회원이 없습니다</p>
              <Link
                href="/coach-portal/members/new"
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                첫 회원을 등록해보세요
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

