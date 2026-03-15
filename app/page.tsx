"use client"

import { FormEvent, useState } from "react"

const LOCAL_BACKGROUND_ARTWORK_URL = "/MindMirror.jpg"
const FALLBACK_BACKGROUND_ARTWORK_URL =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/a2958387810_10-KCuf6UQwKAm5tja3RshYOLCTYPM6UC.jpg"

export default function Home() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<{
    tone: "idle" | "success" | "error"
    message: string
  }>({
    tone: "idle",
    message: "",
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!email.trim()) {
      setStatus({
        tone: "error",
        message: "Enter an email to join the beta.",
      })
      return
    }

    setIsSubmitting(true)
    setStatus({ tone: "idle", message: "" })

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { error?: string; success?: boolean; duplicate?: boolean }
        | null

      if (!response.ok) {
        throw new Error(payload?.error || "Something went wrong.")
      }

      setEmail("")
      setStatus({
        tone: "success",
        message: payload?.duplicate ? "You're already on the list." : "You're on the list.",
      })
    } catch (error) {
      setStatus({
        tone: "error",
        message:
          error instanceof Error ? error.message : "Unable to join right now.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-white px-6 py-10 text-stone-950 sm:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 scale-[1.04] bg-cover bg-center bg-no-repeat blur-[8px]"
        style={{
          backgroundImage: `url("${LOCAL_BACKGROUND_ARTWORK_URL}"), url("${FALLBACK_BACKGROUND_ARTWORK_URL}")`,
          opacity: 0.8,
        }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-white/32" />
      <div aria-hidden="true" className="absolute inset-0 bg-white/12" />

      <div className="relative z-10 flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center">
        <section className="flex w-full max-w-3xl flex-col items-center text-center">
          <div className="w-full max-w-xl">
            <h1
              className="font-display text-[4.25rem] leading-none tracking-[-0.04em] text-stone-950 sm:text-[5.5rem]"
              style={{
                textShadow:
                  "0 0 1px rgba(28, 25, 23, 0.35), 0 0 10px rgba(255, 255, 255, 0.18)",
              }}
            >
              MindMirror
            </h1>

            <p
              className="mt-5 text-base font-light tracking-[0.01em] text-stone-950 sm:text-lg"
              style={{
                textShadow:
                  "0 0 1px rgba(41, 37, 36, 0.2), 0 0 8px rgba(255, 255, 255, 0.14)",
              }}
            >
              Hear a clearer version of yourself.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-12 w-full rounded-full border border-stone-200/90 bg-white/80 px-5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:bg-white"
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-12 rounded-full bg-stone-950 px-6 text-sm text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-500 sm:px-7"
              >
                {isSubmitting ? "Joining..." : "Join the Beta"}
              </button>
            </form>

            <div className="mt-4 min-h-5">
              {status.message ? (
                <p
                  className={
                    status.tone === "error"
                      ? "text-sm text-stone-950"
                      : "text-sm text-stone-950"
                  }
                >
                  {status.message}
                </p>
              ) : null}
            </div>

            <p className="mt-2 text-xs uppercase tracking-[0.28em] text-stone-950">
              Early access. Limited spots.
            </p>
          </div>

          <div className="mt-24 w-full max-w-lg">
            <h2 className="text-[0.7rem] uppercase tracking-[0.36em] text-stone-950">
              How it works
            </h2>

            <div className="mt-8 space-y-4 text-sm leading-7 text-stone-950 sm:text-[0.95rem]">
              <p>Speak what&apos;s on your mind.</p>
              <p>MindMirror understands your thinking patterns.</p>
              <p>You hear a response in your own voice.</p>
            </div>
          </div>
        </section>
      </div>

      <footer className="relative z-10 pt-8 text-center text-[0.7rem] uppercase tracking-[0.24em] text-stone-950">
        MindMirror © 2026
      </footer>
    </main>
  )
}
