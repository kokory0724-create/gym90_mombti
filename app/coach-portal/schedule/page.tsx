'use client'

import { useState, useEffect } from 'react'
import { Calendar, Plus, Clock, User, Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CoachSchedulePage() {
  const router = useRouter()
  const [sessions, setSessions] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    loadSessions()
  }, [selectedDate])

  const loadSessions = () => {
    const stored = JSON.parse(localStorage.getItem('sessions') || '[]')
    const filtered = stored.filter((s: any) => s.date === selectedDate)
    setSessions(filtered.sort((a: any, b: any) => a.time.localeCompare(b.time)))
  }

  const handleDelete = (id: string) => {
    if (confirm('정말 이 일정을 삭제하시겠습니까?')) {
      const allSessions = JSON.parse(localStorage.getItem('sessions') || '[]')
      const updated = allSessions.filter((s: any) => s.id !== id)
      localStorage.setItem('sessions', JSON.stringify(updated))
      loadSessions()
    }
  }

  const getTodaySessions = () => {
    const today = new Date().toISOString().split('T')[0]
    return sessions.filter((s: any) => s.date === today)
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">일정 관리</h1>
              <p className="text-sm text-gray-600 mt-1">PT 일정을 관리하고 조회하세요</p>
            </div>
            <Link
              href="/coach-portal/schedule/new"
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>새 일정 추가</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 날짜 선택 */}
        <div className="card mb-6">
          <div className="flex items-center space-x-4">
            <label htmlFor="date" className="text-sm font-medium text-gray-700">
              날짜 선택:
            </label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* 일정 목록 */}
        <div className="card">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              {new Date(selectedDate).toLocaleDateString('ko-KR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              총 {sessions.length}개의 일정
            </p>
          </div>

          {sessions.length > 0 ? (
            <div className="space-y-4">
              {sessions.map((session: any) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors border border-gray-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <Clock className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-3">
                        <p className="font-semibold text-gray-900 text-lg">
                          {session.memberName || '회원'}
                        </p>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {session.type || 'PT'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{session.time}</span>
                        </div>
                        {session.duration && (
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{session.duration}분</span>
                          </div>
                        )}
                      </div>
                      {session.notes && (
                        <p className="text-sm text-gray-600 mt-2">{session.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => router.push(`/coach-portal/schedule/${session.id}/edit`)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="수정"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(session.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">이 날짜에 일정이 없습니다</p>
              <Link
                href="/coach-portal/schedule/new"
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                새 일정을 추가해보세요
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

