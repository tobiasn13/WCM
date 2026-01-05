'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Mail, Lock, User, Chrome } from 'lucide-react'

export default function SignupPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [googleLoading, setGoogleLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    async function handleSignup(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        if (password !== confirmPassword) {
            setError('Password tidak cocok')
            setLoading(false)
            return
        }

        if (password.length < 6) {
            setError('Password minimal 6 karakter')
            setLoading(false)
            return
        }

        const { error } = await supabase.auth.signUp({
            email,
            password,
        })

        if (error) {
            setError(error.message)
            setLoading(false)
            return
        }

        setSuccess(true)
        setLoading(false)
    }

    async function handleGoogleSignup() {
        setGoogleLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })

        if (error) {
            setError(error.message)
            setGoogleLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-md relative">
                    {/* Decorative Elements */}
                    <div className="absolute -top-20 -left-20 w-64 h-64 bg-[var(--champagne-200)] rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                    <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-[var(--champagne-400)] rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

                    <Card className="glass-card-strong border-0 shadow-2xl relative z-10">
                        <CardHeader className="text-center">
                            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                <Mail className="h-8 w-8 text-green-600" />
                            </div>
                            <CardTitle className="text-2xl text-[var(--foreground)]">Cek Email Anda</CardTitle>
                            <CardDescription>
                                Kami telah mengirimkan link konfirmasi ke <strong>{email}</strong>.
                                Silakan klik link tersebut untuk mengaktifkan akun Anda.
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="justify-center">
                            <Link href="/login">
                                <Button variant="outline" className="glass-card hover:bg-[var(--champagne-100)] border-[var(--glass-border)]">Kembali ke Login</Button>
                            </Link>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md relative">
                {/* Decorative Elements */}
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-[var(--champagne-200)] rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-[var(--champagne-400)] rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

                {/* Logo/Brand */}
                <div className="text-center mb-8 relative z-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-[var(--champagne-gradient-accent)] text-white text-3xl font-bold mb-4 shadow-[0_10px_40px_-10px_rgba(212,175,55,0.5)] ribbon-decoration transform rotate-3 hover:rotate-0 transition-all duration-500">
                        WCM
                    </div>
                    <h1 className="text-3xl font-bold gradient-text tracking-tight">Wedding Client Management</h1>
                    <p className="text-[var(--muted-foreground)] mt-2 font-medium">Kelola klien wedding Anda dengan mudah</p>
                </div>

                <Card className="glass-card-strong border-0 shadow-2xl relative z-10">
                    <CardHeader className="space-y-1 pb-4">
                        <CardTitle className="text-2xl text-center text-[var(--foreground)]">Buat Akun</CardTitle>
                        <CardDescription className="text-center text-[var(--muted-foreground)]">
                            Daftar untuk mulai mengelola klien wedding Anda
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {error && (
                            <div className="bg-red-50/80 backdrop-blur-sm text-red-600 text-sm p-3 rounded-xl border border-red-200/50">
                                {error}
                            </div>
                        )}

                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-12 text-base glass-card hover:bg-white/60 border-[var(--glass-border)]"
                            onClick={handleGoogleSignup}
                            disabled={googleLoading}
                        >
                            {googleLoading ? (
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            ) : (
                                <Chrome className="mr-2 h-5 w-5" />
                            )}
                            Daftar dengan Google
                        </Button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-[var(--glass-border)]" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white/80 backdrop-blur-md px-2 text-gray-500 rounded-full">Atau</span>
                            </div>
                        </div>

                        <form onSubmit={handleSignup} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="nama@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10 h-12 input-elegant"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Minimal 6 karakter"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="pl-10 h-12 input-elegant"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        placeholder="Ulangi password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="pl-10 h-12 input-elegant"
                                        required
                                    />
                                </div>
                            </div>
                            <Button
                                type="submit"
                                className="w-full h-12 text-base btn-champagne"
                                disabled={loading}
                            >
                                {loading ? (
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                ) : (
                                    <User className="mr-2 h-5 w-5" />
                                )}
                                Buat Akun
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-4">
                        <div className="text-center text-sm text-gray-500">
                            Sudah punya akun?{' '}
                            <Link href="/login" className="text-[var(--primary)] hover:text-[var(--champagne-700)] font-bold transition-all hover:underline decoration-[var(--primary)] underline-offset-4">
                                Masuk di sini
                            </Link>
                        </div>
                    </CardFooter>
                </Card>

                <p className="text-center text-xs text-[var(--muted-foreground)] mt-8">
                    Wedding Client Management by PT Langkah Anak Negeri (PLAN) © 2025
                </p>
            </div>
        </div>
    )
}
