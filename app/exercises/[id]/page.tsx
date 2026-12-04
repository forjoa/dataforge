import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getExerciseById, getExerciseSummaries } from '@/lib/exercises'
import { PlaygroundLayout } from '@/components/playground/PlaygroundLayout'
import { Navbar } from '@/components/layout/Navbar'

interface PlaygroundPageProps {
  params: Promise<{ id: string }>
}

/**
 * Individual exercise playground page.
 * The exercise id in the URL is the single source of truth — makes URLs shareable.
 * Renders server-side for initial load, then hands off to client playground.
 */
export default async function PlaygroundPage({ params }: PlaygroundPageProps) {
  const { id } = await params
  const exercise = getExerciseById(id)

  if (!exercise) {
    notFound()
  }

  return (
    <>
      <Navbar />
      <PlaygroundLayout exercise={exercise} />
    </>
  )
}

export function generateStaticParams() {
  const exercises = getExerciseSummaries()
  return exercises.map((ex) => ({ id: ex.slug }))
}

/** Shared links show the exercise itself, not just the site name */
export async function generateMetadata({ params }: PlaygroundPageProps): Promise<Metadata> {
  const { id } = await params
  const exercise = getExerciseById(id)
  if (!exercise) return {}
  const title = `${exercise.title} — DataForge`
  return {
    title,
    description: exercise.description,
    // Next replaces (does not merge) the parent's openGraph, so the image is repeated here
    openGraph: { title, description: exercise.description, images: ['/og.png'] },
    twitter: { card: 'summary_large_image', title, description: exercise.description, images: ['/og.png'] },
  }
}
