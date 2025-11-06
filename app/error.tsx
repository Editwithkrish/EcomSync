'use client'

import React from 'react'
import { Button } from '@/components/ui/button'

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="max-w-lg text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          An unexpected error occurred. Please try again. If the issue persists, contact support.
        </p>
        {error?.message && (
          <p className="mt-3 text-xs text-muted-foreground">{error.message}</p>
        )}
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button onClick={() => reset()}>Retry</Button>
          <a href="/" className="inline-flex h-9 items-center rounded-md border px-3 text-sm">
            Go Home
          </a>
        </div>
      </div>
    </div>
  )
}