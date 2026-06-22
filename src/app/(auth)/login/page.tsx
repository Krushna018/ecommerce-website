"use client";

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    if (!email || !password) {
      setError("Please enter both email and password")
      setLoading(false)
      return
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      router.push('/account')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[400px] bg-background p-8 rounded-xl border border-muted shadow-sm">
      <div className="mb-8 text-center">
        <Link href="/" className="font-serif text-3xl font-bold tracking-tight text-foreground mb-2 block">STORE.</Link>
        <h1 className="text-xl font-bold mt-6">Welcome back</h1>
        <p className="text-sm text-muted mt-2">Enter your email to sign in to your account</p>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Input 
          label="Email Address" 
          type="email" 
          placeholder="john@example.com" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input 
          label="Password" 
          type="password" 
          placeholder="••••••••" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <div className="flex items-center justify-between text-sm mt-2">
           <label className="flex items-center gap-2 text-muted cursor-pointer">
             <input type="checkbox" className="rounded border-muted text-accent focus:ring-accent" />
             Remember me
           </label>
           <Link href="/login" className="font-medium text-foreground hover:text-accent transition-colors">
             Forgot password?
           </Link>
        </div>

        <Button type="submit" variant="primary" className="w-full mt-4" disabled={loading}>
          {loading ? "Signing In..." : "Sign In"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted mt-8">
        Don't have an account?{" "}
        <Link href="/register" className="font-bold text-foreground hover:text-accent transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  )
}
