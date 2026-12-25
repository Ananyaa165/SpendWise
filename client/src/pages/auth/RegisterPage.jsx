import { useState } from 'react'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Brand from '../../components/common/Brand.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { getAuthError } from '../../utils/authErrors.js'

function RegisterPage() {
  const { isAuthenticated, isLoading, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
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
    const name = form.name.trim()
    const email = form.email.trim()
    const errors = {}

    if (name.length < 2 || name.length > 50) {
      errors.name = 'Name must be between 2 and 50 characters'
    }
    if (!email) errors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address'
    }
    if (form.password.length < 8) {
      errors.password = 'Password must contain at least 8 characters'
    }

    setFieldErrors(errors)
    setFormError('')
    if (Object.keys(errors).length) return

    try {
      await register({ name, email, password: form.password })
      setForm({ name: '', email: '', password: '' })
      navigate('/dashboard', { replace: true })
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
        <h1>Create your account</h1>
        <p>Set up your account to get started with SpendWise.</p>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="auth-field" htmlFor="register-name">
            Full name
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={50}
              value={form.name}
              onChange={updateField}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              required
            />
            {fieldErrors.name && (
              <span className="field-error" id="register-name-error">{fieldErrors.name}</span>
            )}
          </label>
          <label className="auth-field" htmlFor="register-email">
            Email address
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              required
            />
            {fieldErrors.email && (
              <span className="field-error" id="register-email-error">{fieldErrors.email}</span>
            )}
          </label>
          <label className="auth-field" htmlFor="register-password">
            Password
            <span className="password-input">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                value={form.password}
                onChange={updateField}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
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
              <span className="field-error" id="register-password-error">{fieldErrors.password}</span>
            )}
            <span className="field-hint">Use at least 8 characters.</span>
          </label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <button className="auth-submit" type="submit" disabled={isLoading}>
            {isLoading && <LoaderCircle className="spinner" size={18} aria-hidden="true" />}
            {isLoading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <div className="auth-footer">
          Already registered? <Link to="/login">Back to sign in</Link>
        </div>
      </section>
    </main>
  )
}

export default RegisterPage
