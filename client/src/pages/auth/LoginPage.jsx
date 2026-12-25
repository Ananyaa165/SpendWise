import { useState } from 'react'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Brand from '../../components/common/Brand.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { getAuthError } from '../../utils/authErrors.js'

function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const updateField = event => {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
    setFieldErrors(current => ({ ...current, [name]: '' }))
    setFormError('')
  }

  const handleSubmit = async event => {
    event.preventDefault()
    const errors = {}
    const email = form.email.trim()

    if (!email) errors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address'
    }
    if (!form.password) errors.password = 'Password is required'

    setFieldErrors(errors)
    setFormError('')
    if (Object.keys(errors).length) return

    try {
      await login({ email, password: form.password })
      setForm({ email: '', password: '' })
      navigate('/dashboard', { replace: true, state: { from: location.state?.from } })
    } catch (error) {
      const result = getAuthError(error)
      setFormError(result.message)
      setFieldErrors(result.fieldErrors)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Brand />
        <h1>Welcome back</h1>
        <p>Sign in to continue to your personal finance workspace.</p>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="auth-field" htmlFor="login-email">
            Email address
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              required
            />
            {fieldErrors.email && (
              <span className="field-error" id="login-email-error">{fieldErrors.email}</span>
            )}
          </label>
          <label className="auth-field" htmlFor="login-password">
            Password
            <span className="password-input">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={form.password}
                onChange={updateField}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                required
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(value => !value)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            {fieldErrors.password && (
              <span className="field-error" id="login-password-error">{fieldErrors.password}</span>
            )}
          </label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <button className="auth-submit" type="submit" disabled={isLoading}>
            {isLoading && <LoaderCircle className="spinner" size={18} aria-hidden="true" />}
            {isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="auth-footer">
          New to SpendWise? <Link to="/register">Create an account</Link>
        </div>
      </section>
    </main>
  )
}

export default LoginPage
