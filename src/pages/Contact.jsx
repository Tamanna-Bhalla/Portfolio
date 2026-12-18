import { useState } from 'react'
import { usePageMetadata } from '../lib/usePageMetadata.js'

const contactEmail = 'bhallatamanna5@gmail.com'

function Contact() {
  usePageMetadata('Contact', 'Contact Tamanna Bhalla about projects, technology, or collaboration.')
  const [status, setStatus] = useState({ type: 'idle', message: '' })

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')
    const email = formData.get('email')
    const message = formData.get('message')

    try {
      const subject = encodeURIComponent(`Portfolio note from ${name}`)
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`)
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`
      setStatus({ type: 'success', message: 'Your email app should open with a draft. Replace the placeholder email address before publishing.' })
    } catch {
      setStatus({ type: 'error', message: 'Could not prepare an email draft. Please try the email link instead.' })
    }
  }

  return (
    <main className="interior-page">
      <section className="page-hero wrap contact-page-hero">
        <p className="eyebrow"><i /> CONTACT / SAY HELLO</p>
        <h1>Good things begin<br /><em>with a conversation.</em></h1>
        <p className="page-lede">Have a question, want to talk about a project, or just want to say hello? Send a note and I’ll get back to you when I can.</p>
      </section>

      <section className="page-section wrap contact-layout">
        <div className="contact-details">
          <span className="section-kicker">ELSEWHERE</span>
          <a className="contact-email" href={`mailto:${contactEmail}`}>{contactEmail} <span>↗</span></a>
          <div className="contact-social-placeholders">
            <p>GitHub <a href="https://github.com/tamanna-bhalla" target="_blank" rel="noopener noreferrer"><span>github.com/Tamanna-Bhalla ↗</span></a></p>
            <p>LinkedIn <a href="https://www.linkedin.com/in/tamanna-bhalla-4b86421aa/" target="_blank" rel="noopener noreferrer"><span>linkedin.com/in/tamanna-bhalla ↗</span></a></p>
          </div>
          <p className="contact-signoff">Building things with code &amp; curiosity.</p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <span className="section-kicker">SEND A NOTE</span>
          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Name" required maxLength={100} />
          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="your_email@gmail.com" required maxLength={254} />
          <label htmlFor="contact-message">What’s on your mind?</label>
          <textarea id="contact-message" name="message" rows="5" placeholder="Write a message…" required minLength={5} maxLength={3000} />
          <button className="button button-primary" type="submit">Prepare email <span>↗</span></button>
          <p className="form-note">This form opens your email app with a prepared draft. It does not send anything automatically.</p>
          {status.message && <p className={`form-status ${status.type}`} role="status">{status.message}</p>}
        </form>
      </section>
    </main>
  )
}

export default Contact
