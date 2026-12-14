import type { ReactNode } from 'react'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import { RichText } from '@/components/ui/RichText'
import { buttonVariants } from '@/components/ui/Button'
import { COURSE_LESSON_TYPES } from '@/components/gelearn/courseItemKinds'
import { cn, embedVideoUrl } from '@/lib/utils'
import type { CourseLessonType } from '@/types/learning'
import { formatMinutes } from './format'

export interface LessonBodyContent {
  kind: CourseLessonType
  title: string
  video_url: string
  duration: string
  /** Sanitised HTML. */
  body: string
  minutes: number
}

/**
 * What a course lesson shows learners: its type and length, the title, the
 * video, then the text. Shared by the lesson page and the builder's lesson
 * preview, so the preview always matches. A quiz goes in `quiz` (the real
 * player on the lesson page, a local one in the preview).
 */
export function LessonBody({ lesson, titleId, quiz }: { lesson: LessonBodyContent; titleId?: string; quiz?: ReactNode }) {
  const type = COURSE_LESSON_TYPES[lesson.kind]
  const embed = lesson.video_url ? embedVideoUrl(lesson.video_url) : null
  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-700">
          <type.icon sx={{ fontSize: 16 }} />
          {[type.label, lesson.kind === 'video' ? lesson.duration : lesson.minutes ? formatMinutes(lesson.minutes) : ''].filter(Boolean).join(' · ')}
        </p>
        <h1 id={titleId} className="text-3xl font-extrabold leading-tight text-text-primary text-balance">{lesson.title}</h1>
      </header>

      {lesson.kind === 'video' && lesson.video_url && (embed ? (
        <div className="aspect-video overflow-hidden rounded-2xl bg-slate-900">
          <iframe src={embed} title={lesson.title} className="size-full" allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      ) : (
        <a href={lesson.video_url} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ size: 'md' }), 'self-start')}>
          Watch the video <OpenInNewIcon sx={{ fontSize: 16 }} />
        </a>
      ))}

      {lesson.body && <RichText html={lesson.body} className="max-w-3xl text-base text-slate-800" />}

      {quiz}
    </>
  )
}
