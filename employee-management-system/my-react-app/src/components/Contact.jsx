import { useState } from 'react'

function Contact({ user }) {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <section className="contact-page" aria-labelledby="contact-title">
      <div className="contact-intro">
        <div className="eyebrow">GET IN TOUCH</div>
        <h1 id="contact-title">We are here.<br /><span>Let us talk.</span></h1>
        <p>
          Have a question, idea, or feedback about Tally? Send us a message and our team will get back to you.
        </p>

        <div className="contact-details">
          <a href="mailto:hello@tally.app">
            <span>Email</span>
            hello@tally.app
          </a>
          <div>
            <span>Response time</span>
            Within one business day
          </div>
        </div>
      </div>

      <div className="contact-form-panel">
        {submitted ? (
          <div className="contact-success" role="status">
            <span className="success-mark" aria-hidden="true">+</span>
            <h2>Message sent.</h2>
            <p>Thanks for reaching out. We will be in touch soon.</p>
            <button className="auth-secondary" type="button" onClick={() => setSubmitted(false)}>
              Send another message
            </button>
          </div>
        ) : (
          <form className="auth-form contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label>
                Your name
                <input
                  type="text"
                  name="name"
                  placeholder="Your name"
                  defaultValue={user?.name || ''}
                  autoComplete="name"
                  required
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  defaultValue={user?.email || ''}
                  autoComplete="email"
                  required
                />
              </label>
            </div>
            <label>
              Subject
              <select name="subject" defaultValue="" required>
                <option value="" disabled>Choose a topic</option>
                <option>General question</option>
                <option>Feature request</option>
                <option>Report a problem</option>
                <option>Partnership</option>
              </select>
            </label>
            <label>
              Message
              <textarea
                name="message"
                rows="6"
                placeholder="Tell us how we can help..."
                minLength={10}
                required
              />
            </label>
            <button className="auth-submit" type="submit">Send message</button>
          </form>
        )}
      </div>
    </section>
  )
}

export default Contact
