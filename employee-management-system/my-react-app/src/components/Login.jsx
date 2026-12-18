import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'

function Login({ onLogin, onNavigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  const validateEmail = (value) => {
    if (!value.trim()) return 'Email address is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.'
    return ''
  }

  const validatePassword = (value) => {
    if (!value) return 'Password is required.'
    if (value.length < 6) return 'Password must be at least 6 characters.'
    return ''
  }

  const validateField = (field, value) => {
    const message = field === 'email' ? validateEmail(value) : validatePassword(value)
    setErrors((current) => ({ ...current, [field]: message }))
    return message
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {
      email: validateEmail(email),
      password: validatePassword(password),
    }
    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return
    onLogin(email.trim())
  }

  return (
    <main className="auth-page">
      <section className="auth-copy-panel"><p>WELCOME BACK</p><h1>Your next<br />favourite meal<br />is waiting.</h1><span>Fresh flavours. Local kitchens. Delivered fast.</span></section>
      <section className="auth-form-panel" aria-labelledby="login-title">
        <div className="auth-form-inner">
          <span className="auth-icon"><LockKeyhole size={23} /></span>
          <h2 id="login-title">Log in to Zomato</h2>
          <p>Welcome back. Enter your details to continue.</p>
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3"><label htmlFor="login-email" className="form-label">Email address</label><div className={`input-group ${errors.email ? 'has-error' : ''}`}><span className="input-group-text"><Mail size={17} /></span><input id="login-email" className="form-control" type="email" value={email} onChange={(event) => { setEmail(event.target.value); if (errors.email) validateField('email', event.target.value) }} onBlur={() => validateField('email', email)} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'login-email-error' : undefined} required /></div>{errors.email && <p className="field-error" id="login-email-error">{errors.email}</p>}</div>
            <div className="mb-4"><div className="d-flex justify-content-between"><label htmlFor="login-password" className="form-label">Password</label><button className="link-button" type="button">Forgot password?</button></div><div className={`input-group ${errors.password ? 'has-error' : ''}`}><span className="input-group-text"><LockKeyhole size={17} /></span><input id="login-password" className="form-control" type="password" value={password} onChange={(event) => { setPassword(event.target.value); if (errors.password) validateField('password', event.target.value) }} onBlur={() => validateField('password', password)} placeholder="At least 6 characters" autoComplete="current-password" minLength={6} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'login-password-error' : undefined} required /></div>{errors.password && <p className="field-error" id="login-password-error">{errors.password}</p>}</div>
            <button className="btn auth-submit w-100" type="submit">Log in <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">New to Zomato? <button type="button" onClick={() => onNavigate('signup')}>Create an account</button></p>
        </div>
      </section>
    </main>
  )
}

export default Login
