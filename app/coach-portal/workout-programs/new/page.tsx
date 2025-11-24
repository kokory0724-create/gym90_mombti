'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Dumbbell, Plus, X, Save } from 'lucide-react'
import Link from 'next/link'

export default function NewWorkoutProgramPage() {
  const router = useRouter()
  const [members, setMembers] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: '',
    memberId: '',
    goal: '',
    weeklyFrequency: 3,
    duration: 4,
    exercises: [] as any[]
  })
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: 3,
    reps: 10,
    weight: '',
    notes: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('members') || '[]')
    setMembers(stored)
  }, [])

  const handleAddExercise = () => {
    if (!newExercise.name.trim()) {
      alert('운동 이름을 입력해주세요')
      return
    }
    setFormData({
      ...formData,
      exercises: [...formData.exercises, { ...newExercise, id: Date.now() }]
    })
    setNewExercise({
      name: '',
      sets: 3,
      reps: 10,
      weight: '',
      notes: ''
    })
  }

  const handleRemoveExercise = (id: number) => {
    setFormData({
      ...formData,
      exercises: formData.exercises.filter((e: any) => e.id !== id)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    if (!formData.memberId) {
      alert('회원을 선택해주세요')
      setIsSubmitting(false)
      return
    }

    if (formData.exercises.length === 0) {
      alert('최소 1개 이상의 운동을 추가해주세요')
      setIsSubmitting(false)
      return
    }

    const programs = JSON.parse(localStorage.getItem('workoutPrograms') || '[]')
    const newProgram = {
      id: Date.now(),
      ...formData,
      memberId: parseInt(formData.memberId),
      createdAt: new Date().toISOString()
    }
    programs.push(newProgram)
    localStorage.setItem('workoutPrograms', JSON.stringify(programs))

    setTimeout(() => {
      setIsSubmitting(false)
      router.push('/coach-portal/workout-programs')
    }, 500)
  }

  return (
    <>
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">새 운동 프로그램 작성</h1>
              <p className="text-sm text-gray-600 mt-1">회원에게 맞춤 운동 프로그램을 작성하세요</p>
            </div>
            <Link
              href="/coach-portal/workout-programs"
              className="text-gray-600 hover:text-gray-900"
            >
              취소
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 기본 정보 */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">기본 정보</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  프로그램 이름
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="예: 초보자 상체 운동 프로그램"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  회원 선택
                </label>
                <select
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">회원을 선택하세요</option>
                  {members.map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  목표
                </label>
                <input
                  type="text"
                  value={formData.goal}
                  onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                  className="input-field"
                  placeholder="예: 체중 감량, 근력 향상, 체형 개선"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    주당 운동 횟수
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={formData.weeklyFrequency}
                    onChange={(e) => setFormData({ ...formData, weeklyFrequency: parseInt(e.target.value) })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    프로그램 기간 (주)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 운동 추가 */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">운동 추가</h2>
            
            <div className="bg-gray-50 p-4 rounded-xl mb-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3">
                <input
                  type="text"
                  placeholder="운동 이름"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="세트"
                  min="1"
                  value={newExercise.sets}
                  onChange={(e) => setNewExercise({ ...newExercise, sets: parseInt(e.target.value) })}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="횟수"
                  min="1"
                  value={newExercise.reps}
                  onChange={(e) => setNewExercise({ ...newExercise, reps: parseInt(e.target.value) })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="무게 (선택)"
                  value={newExercise.weight}
                  onChange={(e) => setNewExercise({ ...newExercise, weight: e.target.value })}
                  className="input-field"
                />
                <button
                  type="button"
                  onClick={handleAddExercise}
                  className="btn-primary flex items-center justify-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>추가</span>
                </button>
              </div>
              {newExercise.notes && (
                <input
                  type="text"
                  placeholder="메모 (선택)"
                  value={newExercise.notes}
                  onChange={(e) => setNewExercise({ ...newExercise, notes: e.target.value })}
                  className="input-field"
                />
              )}
            </div>

            {/* 추가된 운동 목록 */}
            {formData.exercises.length > 0 && (
              <div className="space-y-2">
                {formData.exercises.map((exercise: any) => (
                  <div
                    key={exercise.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <span className="font-medium text-gray-900">{exercise.name}</span>
                        <span className="text-sm text-gray-600">
                          {exercise.sets}세트 × {exercise.reps}회
                        </span>
                        {exercise.weight && (
                          <span className="text-sm text-gray-600">{exercise.weight}kg</span>
                        )}
                        {exercise.notes && (
                          <span className="text-sm text-gray-500">({exercise.notes})</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveExercise(exercise.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 제출 버튼 */}
          <div className="flex items-center justify-end space-x-4">
            <Link
              href="/coach-portal/workout-programs"
              className="px-6 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
            >
              취소
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? '저장 중...' : '프로그램 저장'}</span>
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

