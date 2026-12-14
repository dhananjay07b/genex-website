import { useEffect, useRef } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import { LessonBody } from '@/pages/GeLearn/course/LessonBody'
import type { CourseLessonType, QuizQuestion } from '@/types/learning'
import { QuizPreview } from './QuizPreview'

export interface PreviewedLesson {
  kind: CourseLessonType
  title: string
  video_url: string
  duration: string
  body: string
  is_preview: boolean
  pass_mark: number
  questions: QuizQuestion[]
}

const WORDS_PER_MINUTE = 200

/** As the server counts it (learning.serializers.lesson_own_minutes); a video shows its own length instead. */
function minutesOf(lesson: PreviewedLesson): number {
  const words = lesson.body.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
  const reading = words ? Math.ceil(words / WORDS_PER_MINUTE) : 0
  return Math.max(1, reading + (lesson.kind === 'quiz' ? lesson.questions.length : 0))
}

/**
 * One lesson as learners will see it on its lesson page, drawn from the
 * builder's current (even unsaved) content with the page's own LessonBody.
 * Quizzes are graded here and nothing is saved.
 */
export function LessonPreviewModal({ lesson, courseTitle, onClose }: {
  lesson: PreviewedLesson
  courseTitle: string
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow }
  }, [onClose])

  const title = lesson.title.trim() || 'Untitled lesson'

  return (
    <div className="fixed inset-0 z-50 bg-dark-bg/45 flex items-start justify-center p-2 sm:p-4 overflow-y-auto" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div role="dialog" aria-modal="true" aria-labelledby="lesson-preview-title" className="w-full max-w-4xl my-4 sm:my-6 bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-border bg-amber-50">
          <p className="text-sm font-semibold text-amber-900">Preview of this lesson as learners will see it. Only you can see it; nothing is published.</p>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close preview"
            className="size-9 rounded-lg flex items-center justify-center text-text-primary hover:bg-amber-100 shrink-0">
            <CloseIcon sx={{ fontSize: 20 }} />
          </button>
        </div>

        <div className="border-b border-border">
          <p className="flex min-w-0 items-center gap-1.5 px-5 py-3 text-xs font-bold text-text-muted sm:px-8">
            <span className="shrink-0">Courses</span>
            <ChevronRightIcon sx={{ fontSize: 14 }} className="shrink-0" />
            <span className="truncate">{courseTitle.trim() || 'Untitled course'}</span>
            <ChevronRightIcon sx={{ fontSize: 14 }} className="shrink-0" />
            <span className="truncate text-text-primary">{title}</span>
          </p>
        </div>

        <article className="flex min-w-0 flex-col gap-6 px-5 py-8 sm:px-8">
          {lesson.is_preview && (
            <p className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
              <VisibilityOutlinedIcon sx={{ fontSize: 18 }} className="shrink-0" />
              <span className="flex-1 min-w-48">Free preview: visitors can open this lesson before they enroll.</span>
            </p>
          )}
          <LessonBody titleId="lesson-preview-title"
            lesson={{ kind: lesson.kind, title, video_url: lesson.video_url.trim(), duration: lesson.duration.trim(), body: lesson.body, minutes: minutesOf(lesson) }}
            quiz={lesson.kind === 'quiz' && <QuizPreview questions={lesson.questions} passMark={lesson.pass_mark} />} />
          {lesson.kind !== 'quiz' && !lesson.body.replace(/<[^>]*>/g, '').trim() && !lesson.video_url.trim() && (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-text-muted">
              Nothing to show yet. {lesson.kind === 'video' ? 'Add the video link' : 'Write the lesson text'} to see it here.
            </p>
          )}
        </article>
      </div>
    </div>
  )
}
