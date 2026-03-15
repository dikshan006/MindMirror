import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function createSupabaseClient(preferServiceRole = false) {
  const apiKey =
    preferServiceRole && supabaseServiceRoleKey
      ? supabaseServiceRoleKey
      : supabaseAnonKey

  return createClient(supabaseUrl, apiKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

async function getWaitlistCount() {
  const supabase = createSupabaseClient(true)
  const { count, error } = await supabase
    .from("waitlist")
    .select("*", { count: "exact", head: true })

  if (error) {
    throw error
  }

  return count ?? 0
}

export async function GET() {
  try {
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: "Waitlist is not configured yet" },
        { status: 500 }
      )
    }

    const count = await getWaitlistCount()
    return NextResponse.json({ count })
  } catch (error) {
    console.error("Error fetching waitlist count:", error)
    return NextResponse.json(
      { error: "Failed to load waitlist count" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : ""

    if (!normalizedEmail) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    if (!emailPattern.test(normalizedEmail)) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 })
    }

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Missing Supabase environment variables")
      return NextResponse.json(
        { error: "Waitlist is not configured yet" },
        { status: 500 }
      )
    }

    const supabase = createSupabaseClient()

    const { error } = await supabase.from("waitlist").insert([{ email: normalizedEmail }])

    if (error) {
      if (error.code === "23505") {
        const count = await getWaitlistCount().catch(() => null)
        return NextResponse.json({ success: true, duplicate: true, count })
      }

      console.error("Supabase error:", error)
      return NextResponse.json({ error: "Failed to add to waitlist" }, { status: 500 })
    }

    const count = await getWaitlistCount().catch(() => null)

    return NextResponse.json({ success: true, count })
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
