import React from 'react'
import { Outlet } from 'react-router-dom'
import './auth.css'

function Auth() {

  document.body.classList.add('bg-account')
  return (
    <div className="auth-shell">
      <aside className="auth-brand" aria-hidden="true">
        <span className="auth-orb auth-orb-lg" />
        <span className="auth-orb auth-orb-md" />
        <span className="auth-orb auth-orb-sm" />
        <div className="auth-brand-content">
          <span className="auth-badge">Admin Portal</span>
          <h2>Welcome to<br />VINOVA</h2>
          <p>Sign in to manage your business from one secure dashboard.</p>
        </div>
        <span className="auth-brand-footer">© {new Date().getFullYear()} VINOVA. All rights reserved.</span>
      </aside>

      <main className="auth-main">
        <div className="auth-panel">
          <img src="/vinova_logo.png" className="auth-logo" alt="VINOVA" />
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Auth
