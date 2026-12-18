import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react'

function Signup({ onSignup, onNavigate }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})

  const validators = {
    name: (value) => {
      if (!value.trim()) return 'Your name is required.'
      if (value.trim().length < 2) return 'Name must be at least 2 characters.'
      return ''
    },
    email: (value) => {
      if (!value.trim()) return 'Email address is required.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.'
      return ''
    },
    password: (value) => {
      if (!value) return 'Password is required.'
      if (value.length < 8) return 'Password must be at least 8 characters.'
      if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Password must include a letter and a number.'
      return ''
    },
    confirmPassword: (value) => {
      if (!value) return 'Please confirm your password.'
      if (value !== password) return 'Passwords do not match.'
      return ''
    },
  }

  const validateField = (field, value) => {
    const message = validators[field](value)
    setErrors((current) => ({ ...current, [field]: message }))
    return message
  }

  const handleChange = (field, setter) => (event) => {
    const { value } = event.target
    setter(value)
    if (errors[field]) validateField(field, value)
    if (field === 'password' && errors.confirmPassword) {
      setErrors((current) => ({
        ...current,
        confirmPassword: confirmPassword && value !== confirmPassword ? 'Passwords do not match.' : '',
      }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {
      name: validators.name(name),
      email: validators.email(email),
      password: validators.password(password),
      confirmPassword: validators.confirmPassword(confirmPassword),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return
    onSignup(name.trim(), email.trim())
  }

  return (
    <main className="auth-page">
      <section className="auth-copy-panel signup"><p>COME HUNGRY</p><h1>More choice.<br />More flavour.<br />More you.</h1><span>Create your account and make every meal a little better.</span></section>
      <section className="auth-form-panel" aria-labelledby="signup-title">
        <div className="auth-form-inner">
          <span className="auth-icon"><UserRound size={23} /></span>
          <h2 id="signup-title">Create your account</h2>
          <p>Join and discover great food around you.</p>
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3"><label htmlFor="signup-name" className="form-label">Your name</label><div className={`input-group ${errors.name ? 'has-error' : ''}`}><span className="input-group-text"><UserRound size={17} /></span><input id="signup-name" className="form-control" type="text" value={name} onChange={handleChange('name', setName)} onBlur={() => validateField('name', name)} placeholder="Your full name" autoComplete="name" minLength={2} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'signup-name-error' : undefined} required /></div>{errors.name && <p className="field-error" id="signup-name-error">{errors.name}</p>}</div>
            <div className="mb-3"><label htmlFor="signup-email" className="form-label">Email address</label><div className={`input-group ${errors.email ? 'has-error' : ''}`}><span className="input-group-text"><Mail size={17} /></span><input id="signup-email" className="form-control" type="email" value={email} onChange={handleChange('email', setEmail)} onBlur={() => validateField('email', email)} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'signup-email-error' : undefined} required /></div>{errors.email && <p className="field-error" id="signup-email-error">{errors.email}</p>}</div>
            <div className="mb-3"><label htmlFor="signup-password" className="form-label">Password</label><div className={`input-group ${errors.password ? 'has-error' : ''}`}><span className="input-group-text"><LockKeyhole size={17} /></span><input id="signup-password" className="form-control" type="password" value={password} onChange={handleChange('password', setPassword)} onBlur={() => validateField('password', password)} placeholder="8+ characters, letter and number" autoComplete="new-password" minLength={8} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'signup-password-error' : 'password-hint'} required /></div>{errors.password ? <p className="field-error" id="signup-password-error">{errors.password}</p> : <p className="field-hint" id="password-hint">Use at least 8 characters, including a letter and a number.</p>}</div>
            <div className="mb-4"><label htmlFor="signup-confirm-password" className="form-label">Confirm password</label><div className={`input-group ${errors.confirmPassword ? 'has-error' : ''}`}><span className="input-group-text"><LockKeyhole size={17} /></span><input id="signup-confirm-password" className="form-control" type="password" value={confirmPassword} onChange={handleChange('confirmPassword', setConfirmPassword)} onBlur={() => validateField('confirmPassword', confirmPassword)} placeholder="Enter your password again" autoComplete="new-password" aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? 'signup-confirm-password-error' : undefined} required /></div>{errors.confirmPassword && <p className="field-error" id="signup-confirm-password-error">{errors.confirmPassword}</p>}</div>
            <button className="btn auth-submit w-100" type="submit">Create account <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">Already have an account? <button type="button" onClick={() => onNavigate('login')}>Log in</button></p>
        </div>
      </section>
    </main>
  )
}

export default Signup
