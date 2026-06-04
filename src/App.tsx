import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const filterOptions = ['all', 'active', 'completed'] as const
const priorityOptions = ['Low', 'Medium', 'High'] as const

const priorityStyles = {
  Low: 'bg-[#D1FAE5] text-[#0F172A]',
  Medium: 'bg-[#FDE68A] text-[#92400E]',
  High: 'bg-[#FECACA] text-[#B91C1C]',
}

const STORAGE_KEY = 'todo_app_tasks_v1'

type Filter = (typeof filterOptions)[number]
type Priority = (typeof priorityOptions)[number]

type Task = {
  id: string
  text: string
  completed: boolean
  priority: Priority
  createdDate: string
}

const normalizeTasks = (value: unknown): Task[] | null => {
  if (!Array.isArray(value)) return null

  const normalized: Task[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) return null

    const candidate = item as Record<string, unknown>
    const createdDate = candidate.createdDate ?? candidate.created_at
    if (
      typeof candidate.id === 'string' &&
      typeof candidate.text === 'string' &&
      typeof candidate.completed === 'boolean' &&
      typeof candidate.priority === 'string' &&
      priorityOptions.includes(candidate.priority as Priority) &&
      typeof createdDate === 'string'
    ) {
      normalized.push({
        id: candidate.id,
        text: candidate.text,
        completed: candidate.completed,
        priority: candidate.priority as Priority,
        createdDate,
      })
    } else {
      return null
    }
  }

  return normalized
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [text, setText] = useState('')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [filter, setFilter] = useState<Filter>('all')

  const isInitialMount = useRef(true)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return

    try {
      const parsed = JSON.parse(saved)
      const normalizedTasks = normalizeTasks(parsed)
      if (normalizedTasks) {
        setTasks(normalizedTasks)
      } else {
        throw new Error('Invalid task data')
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const visibleTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter((task) => !task.completed)
    if (filter === 'completed') return tasks.filter((task) => task.completed)
    return tasks
  }, [filter, tasks])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((task) => task.completed).length
    const pending = total - completed
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100)
    return { total, completed, pending, percent }
  }, [tasks])

  const addTask = () => {
    const trimmed = text.trim()
    if (!trimmed) return

    const newTask: Task = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      text: trimmed,
      completed: false,
      priority,
      createdDate: new Date().toISOString(),
    }

    setTasks((prev) => [newTask, ...prev])
    setText('')
  }

  const toggleTask = (task: Task) => {
    setTasks((prev) => prev.map((item) => (item.id === task.id ? { ...item, completed: !item.completed } : item)))
  }

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FBF8FF] via-[#FCFCFF] to-[#FFFBEE] text-[#0F172A]">
      <div className="absolute inset-0 pointer-events-none">
        <div className="blob top-[-120px] left-[-100px] h-72 w-72 rounded-full bg-[#E9D5FF]/70 blur-3xl" />
        <div className="blob top-[60px] right-[-80px] h-64 w-64 rounded-full bg-[#FECACA]/70 blur-3xl" />
        <div className="blob bottom-[-100px] left-[50%] translate-x-[-50%] h-72 w-72 rounded-full bg-[#DBEAFE]/70 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-10 flex flex-col gap-6 rounded-[24px] border border-[#E5E7EB] bg-white/95 p-8 shadow-[0_28px_90px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-[#64748B]">Productivity Dashboard</p>
            <h1 className="text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl">My Tasks</h1>
            <p className="max-w-xl text-sm font-medium text-[#A78BFA] text-center sm:text-left">Focus. Finish. Repeat.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total', value: stats.total, accent: 'bg-[#DBEAFE]/80 text-[#1D4ED8]' },
              { label: 'Completed', value: stats.completed, accent: 'bg-[#D1FAE5]/80 text-[#047857]' },
              { label: 'Pending', value: stats.pending, accent: 'bg-[#FDE68A]/80 text-[#92400E]' },
              { label: 'Completion', value: `${stats.percent}%`, accent: 'bg-[#FDE68A]/80 text-[#92400E]' },
            ].map((stat) => (
              <div key={stat.label} className={`rounded-[20px] border border-[#E5E7EB] px-5 py-4 shadow-sm ${stat.accent}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#475569]">{stat.label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A]">{stat.value}</p>
              </div>
            ))}
          </div>
        </header>

        <main className="space-y-8">
          <section className="rounded-[24px] border border-[#E5E7EB] bg-white p-8 shadow-[0_24px_80px_rgba(15,23,42,0.12)] transition-shadow duration-300">
            <div className="flex flex-col items-center gap-6 text-center lg:flex-row lg:items-center lg:justify-between lg:text-left">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">Task Manager</h2>
                <p className="mt-2 text-sm font-medium text-[#A78BFA]">Focus. Finish. Repeat.</p>
              </div>
            </div>

            <div className="mt-8">
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    placeholder="Add a task title"
                    className="w-full rounded-[20px] border border-[#E5E7EB] bg-[#FAFAFE] px-5 py-4 text-sm text-[#0F172A] outline-none transition focus:border-[#A78BFA] focus:ring-2 focus:ring-[#A78BFA]/20"
                  />
                  <button
                    onClick={addTask}
                    className="inline-flex items-center justify-center rounded-[20px] bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-[#A78BFA]/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-[#8B5CF6]/30"
                  >
                    Add Task
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {priorityOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => setPriority(option)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition duration-200 ${
                        priority === option
                          ? 'bg-[#A78BFA] text-white shadow-lg shadow-[#A78BFA]/20'
                          : 'bg-[#F3F4F6] text-[#475569] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-[24px] border border-[#E5E7EB] bg-white p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-[#0F172A]">Tasks</h3>
                <p className="mt-2 text-sm leading-6 text-[#64748B]">Filter and manage your tasks in one elegant space.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {filterOptions.map((option) => {
                  const isActive = filter === option
                  const base = 'rounded-full px-4 py-2 text-sm font-semibold transition duration-200'
                  const style =
                    option === 'all'
                      ? isActive
                        ? 'bg-[#A78BFA] text-white'
                        : 'bg-[#F3E8FF] text-[#7C3AED] hover:bg-[#E9D5FF]'
                      : option === 'active'
                      ? isActive
                        ? 'bg-[#DBEAFE] text-[#047857]'
                        : 'bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE]'
                      : isActive
                      ? 'bg-[#D1FAE5] text-[#047857]'
                      : 'bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]'
                  return (
                    <button key={option} className={`${base} ${style}`} onClick={() => setFilter(option)}>
                      {option === 'all' ? 'All' : option === 'active' ? 'Active' : 'Completed'}
                    </button>
                  )
                })}
              </div>
            </div>

            {visibleTasks.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[#E5E7EB] bg-[#F8FAFF] p-12 text-center text-[#64748B]">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#DBEAFE] text-3xl">?</div>
                <h4 className="text-xl font-semibold text-[#0F172A]">No tasks yet</h4>
                <p className="mt-2 text-sm text-[#64748B]">Add your first task and it will stay until you delete it.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {visibleTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className={`rounded-[24px] border px-6 py-5 shadow-[0_12px_30px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.12)] ${
                        task.completed ? 'border-[#D1FAE5] bg-[#ECFDF5]' : 'border-[#E5E7EB] bg-white'
                      }`}
                    >
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                          <button
                            onClick={() => toggleTask(task)}
                            className={`mt-1 h-6 w-6 shrink-0 rounded-full border transition duration-200 ${
                              task.completed ? 'border-[#10B981] bg-[#10B981] text-white' : 'border-[#E5E7EB] bg-white text-transparent'
                            }`}
                          >
                            ?
                          </button>
                          <div>
                            <p className={`text-base font-semibold ${task.completed ? 'text-[#475569] line-through' : 'text-[#0F172A]'}`}>
                              {task.text}
                            </p>
                            <p className="mt-2 text-sm text-[#64748B]">Created on {new Date(task.createdDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${priorityStyles[task.priority]}`}>
                            {task.priority}
                          </span>
                          <button
                            onClick={() => removeTask(task.id)}
                            className="rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#EF4444] transition duration-200 hover:bg-[#FEF2F2]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
