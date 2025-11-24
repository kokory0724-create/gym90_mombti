'use client'

import { useState, useEffect } from 'react'
import { Dumbbell, Plus, Edit, Trash2, Users, Target } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function WorkoutProgramsPage() {
  const router = useRouter()
  const [programs, setPrograms] = useState<any[]>([])
  const [members, setMembers] = useState<any[]>([])

  useEffect(() => {
    loadPrograms()
    loadMembers()
  }, [])

  const loadPrograms = () => {
    const stored = JSON.parse(localStorage.getItem('workoutPrograms') || '[]')
    setPrograms(stored)
  }

  const loadMembers = () => {
    const stored = JSON.parse(localStorage.getItem('members') || '[]')
    setMembers(stored)
  }

  const handleDelete = (id: string) => {
    if (confirm('정말 이 프로그램을 삭제하시겠습니까?')) {
      const updated = programs.filter((p: any) => p.id !== id)
      localStorage.setItem('workoutPrograms', JSON.stringify(updated))
      loadPrograms()
    }
  }

  const getMemberName = (memberId: number) => {
    const member = members.find((m: any) => m.id === memberId)
    return member ? member.name : '알 수 없음'
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">운동 프로그램 관리</h1>
              <p className="text-sm text-gray-600 mt-1">회원별 맞춤 운동 프로그램을 작성하고 관리하세요</p>
            </div>
            <Link
              href="/coach-portal/workout-programs/new"
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>새 프로그램 작성</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {programs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program: any) => (
              <div
                key={program.id}
                className="card hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Dumbbell className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{program.name}</h3>
                      <p className="text-sm text-gray-600">{getMemberName(program.memberId)}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Target className="w-4 h-4" />
                    <span>목표: {program.goal || '일반 운동'}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>운동 횟수: 주 {program.weeklyFrequency || 0}회</span>
                  </div>
                  {program.duration && (
                    <div className="text-sm text-gray-600">
                      기간: {program.duration}주
                    </div>
                  )}
                </div>

                {program.exercises && program.exercises.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-700 mb-2">주요 운동:</p>
                    <div className="flex flex-wrap gap-2">
                      {program.exercises.slice(0, 3).map((exercise: any, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-gray-100 rounded-lg text-xs text-gray-700"
                        >
                          {exercise.name}
                        </span>
                      ))}
                      {program.exercises.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 rounded-lg text-xs text-gray-700">
                          +{program.exercises.length - 3}개
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className="text-xs text-gray-500">
                    {program.createdAt 
                      ? new Date(program.createdAt).toLocaleDateString('ko-KR')
                      : '날짜 없음'}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => router.push(`/coach-portal/workout-programs/${program.id}/edit`)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="수정"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(program.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <Dumbbell className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-2">작성된 운동 프로그램이 없습니다</p>
            <Link
              href="/coach-portal/workout-programs/new"
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              첫 프로그램을 작성해보세요
            </Link>
          </div>
        )}
      </main>
    </>
  )
}

