'use client'

import { useState, useEffect } from 'react'
import { UserCog, Search, Plus, Edit, Trash2, Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function AdminCoachesPage() {
  const router = useRouter()
  const [coaches, setCoaches] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')

  useEffect(() => {
    loadCoaches()
  }, [])

  const loadCoaches = () => {
    const stored = JSON.parse(localStorage.getItem('coaches') || '[]')
    setCoaches(stored)
  }

  const handleDelete = (id: string) => {
    if (confirm('정말 이 코치를 삭제하시겠습니까?')) {
      const updated = coaches.filter((c: any) => c.id !== id)
      localStorage.setItem('coaches', JSON.stringify(updated))
      loadCoaches()
    }
  }

  const filteredCoaches = coaches.filter((coach: any) => {
    const matchesSearch = 
      coach.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (coach.email && coach.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (coach.phone && coach.phone.includes(searchTerm))
    const matchesStatus = filterStatus === 'all' || coach.status === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">코치 관리</h1>
              <p className="text-sm text-gray-600 mt-1">전체 코치를 관리하고 조회하세요</p>
            </div>
            <Link
              href="/admin-portal/coaches/new"
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>새 코치 등록</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 검색 및 필터 */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="이름, 이메일 또는 전화번호로 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex gap-2">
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
          </div>
        </div>

        {/* 코치 목록 */}
        <div className="card">
          {filteredCoaches.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">이름</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">이메일</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">전화번호</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">등록일</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">상태</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">작업</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCoaches.map((coach: any) => (
                    <tr key={coach.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <UserCog className="w-5 h-5 text-purple-600" />
                          </div>
                          <span className="font-medium text-gray-900">{coach.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span>{coach.email || '-'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{coach.phone || '-'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {coach.createdAt 
                          ? new Date(coach.createdAt).toLocaleDateString('ko-KR')
                          : '-'}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          coach.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {coach.status === 'active' ? '활성' : '비활성'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => router.push(`/admin-portal/coaches/${coach.id}/edit`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="수정"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(coach.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <UserCog className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">등록된 코치가 없습니다</p>
              <Link
                href="/admin-portal/coaches/new"
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                첫 코치를 등록해보세요
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

