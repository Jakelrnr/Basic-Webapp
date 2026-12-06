import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { animate, createTimeline, stagger } from 'animejs'
import { Input } from '../components/ui/input'
import { Logo } from '../components/logo'
import { APP_NAME } from '../lib/config'
import { register } from '../lib/api'
import { prefersReducedMotion } from '../lib/motion'

export default function SignUpPage({ title = 'Create an account' }: { title?: string }) {
  const navigate = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return

    const brand = el.querySelectorAll('.signup-brand')
    const fields = el.querySelectorAll('.signup-field')

    const tl = createTimeline({ defaults: { ease: 'outExpo' } })
      .add(brand, { opacity: [0, 1], translateY: [12, 0], duration: 700 })
      .add(fields, { opacity: [0, 1], translateY: [12, 0], duration: 600, delay: stagger(70) }, '-=450')

    return () => {
      tl.revert()
    }
  }, [])

  function shake() {
    if (prefersReducedMotion() || !formRef.current) return
    animate(formRef.current, {
      translateX: [0, -10, 10, -6, 6, 0],
      duration: 400,
      ease: 'outQuad',
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setNotice('')
    const data = new FormData(e.currentTarget)
    const username = data.get('username') as string
    const email = data.get('email') as string
    const password = data.get('password') as string
    const confirmPassword = data.get('confirmPassword') as string

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      shake()
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      shake()
      return
    }

    setLoading(true)
    try {
      const res = await register({ username, email, password })
      if (res.status === 'pending') {
        setNotice(res.message || 'Account created! Awaiting administrator approval before signing in.')
      } else {
        navigate('/homepage')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
      shake()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={root} className="login">
      <form ref={formRef} onSubmit={handleSubmit} className="card">
        <div className="signup-field motion-safe:opacity-0">
          <h1>{title}</h1>
          <small>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--ac)', textDecoration: 'none' }}>
              Sign in
            </Link>
          </small>
        </div>

        <div className="signup-field motion-safe:opacity-0">
          <Input label="Username" name="username" autoComplete="username" placeholder="username" required />
        </div>

        <div className="signup-field motion-safe:opacity-0">
          <Input label="Email Address" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </div>

        <div className="signup-field motion-safe:opacity-0">
          <Input label="Password" name="password" type="password" placeholder="At least 8 characters" required />
        </div>

        <div className="signup-field motion-safe:opacity-0">
          <Input label="Confirm Password" name="confirmPassword" type="password" placeholder="Repeat password" required />
        </div>

        {error && (
          <p role="alert" className="err" style={{ margin: 0 }}>
            {error}
          </p>
        )}

        {notice && (
          <p className="up" style={{ margin: 0, fontSize: 13 }}>
            {notice}{' '}
            <Link to="/login" style={{ color: 'var(--ac)' }}>
              Go to Sign in
            </Link>
          </p>
        )}

        <button type="submit" disabled={loading} className="signup-field motion-safe:opacity-0">
          {loading ? 'Creating Account…' : 'Sign Up'}
        </button>
      </form>

      <div className="card signup-brand motion-safe:opacity-0">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Logo size={64} />
          <div>
            <h3>{APP_NAME}</h3>
            <small>Household carbon &amp; KPI workspace</small>
          </div>
        </div>
        <p style={{ margin: 0, color: 'var(--mut)', lineHeight: 1.5 }}>
          Create an account to track your household footprint, compare against your local area average, and set monthly CO₂ reduction targets.
        </p>
        <div style={{ borderTop: '1px solid var(--bd)', paddingTop: 10 }}>
          <small>Or jump straight to the dashboard preview:</small>
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <Link to="/homepage" style={{ color: 'var(--ac)', textDecoration: 'none', fontSize: 13 }}>
              Open Dashboard →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
