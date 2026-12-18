function Signout({ user, onSignout, onNavigate }) {
  return (
    <section className="auth-card signout-card" aria-labelledby="signout-title">
      <div className="eyebrow">SESSION</div>
      <h1 id="signout-title">See you soon,<br /><span>{user?.name || 'counter'}.</span></h1>
      <p className="auth-copy">
        {user ? `Sign out of ${user.email}? Your counter remains available on this device.` : 'You are not currently signed in.'}
      </p>

      <div className="signout-actions">
        {user && <button className="auth-submit" type="button" onClick={onSignout}>Sign out</button>}
        <button className="auth-secondary" type="button" onClick={() => onNavigate('home')}>
          Back to counter
        </button>
      </div>
    </section>
  )
}

export default Signout
