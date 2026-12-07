import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { animate, createTimeline, stagger } from 'animejs'
import { Input } from '../components/ui/input'
import { prefersReducedMotion } from '../lib/motion'
import { login } from '../lib/api'
import { Logo } from '../components/logo'
import { APP_NAME } from '../lib/config'

export default function LoginPage() {
  const navigate = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return

    const brand = el.querySelectorAll('.login-brand')
    const fields = el.querySelectorAll('.login-field')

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
    setLoading(true)
    setError('')

    try {
      await login({ username, password })
      navigate('/homepage')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials')
      shake()
    } finally {
      setLoading(false)
    }
  }

  const payload = JSON.stringify({ username: username || 'username', password: password ? '••••••••' : '' }, null, 2)

  return (
    <div ref={root} className="login">
      <form ref={formRef} onSubmit={handleSubmit} className="card">
        <div className="login-field motion-safe:opacity-0">
          <h1>Sign in</h1>
          <small>Log in to see your footprint KPIs, progress, and bookings.</small>
        </div>

        <div className="login-field motion-safe:opacity-0">
          <Input
            label="Username or email"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="username"
            required
          />
        </div>

        <div className="login-field motion-safe:opacity-0">
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="login-field motion-safe:opacity-0">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        {error && (
          <p role="alert" className="err" style={{ margin: 0 }}>
            {error}
          </p>
        )}

        <small className="login-field motion-safe:opacity-0">
          Don&apos;t have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--ac)', textDecoration: 'none' }}>
            Sign up
          </Link>
          {' · '}
          <Link to="/homepage" style={{ color: 'var(--ac)', textDecoration: 'none' }}>
            Back to dashboard
          </Link>
        </small>
      </form>

      <div className="card login-brand motion-safe:opacity-0">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Logo size={56} />
          <div>
            <h3>{APP_NAME}</h3>
            <small>Small changes at home add up to a big drop in your footprint.</small>
          </div>
        </div>

        <div style={{ fontSize: 13, color: 'var(--mut)' }}>
          <p style={{ margin: '4px 0 8px' }}>When you click Sign in:</p>
          <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4 }}>
            <li>
              <code>login()</code> in <code>src/lib/api.ts</code> sends a session request:
              <pre>{`POST /api/login\nContent-Type: application/json\n\n${payload}`}</pre>
            </li>
            <li>FastAPI verifies your credentials</li>
            <li>An HttpOnly session cookie is stored and you land on KPIs</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
