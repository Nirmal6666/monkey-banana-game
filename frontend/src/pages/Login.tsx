
import { useState } from 'react'
import type { FormEvent } from 'react'

import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../config/firebase'

import Brand from '../components/Brand'
import AuthCard from '../components/AuthCard'
import '../styles/auth.css'

type LoginProps = {
  onSignup: () => void
  onLogin: () => void
}

function Login({ onSignup, onLogin }: LoginProps) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const data = new FormData(event.currentTarget)

    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))

    setError('')
    setLoading(true)

    try {
      // Authenticate user with Firebase
      await signInWithEmailAndPassword(auth, email, password)

      // Continue to the game
      onLogin()

    } catch (error) {
      const firebaseError = error as { code?: string }

      switch (firebaseError.code) {
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
        case 'auth/user-not-found':
          setError('Invalid email or password.')
          break

        case 'auth/invalid-email':
          setError('Please enter a valid email address.')
          break

        case 'auth/too-many-requests':
          setError('Too many attempts. Please try again later.')
          break

        case 'auth/network-request-failed':
          setError('Network error. Please check your connection.')
          break

        default:
          setError('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-page__branding">
        <Brand size="large" />
        <p className="auth-page__tagline">
          Think Smart. <span>Go Bananas!</span>
        </p>
      </section>

      <section className="auth-page__form">
        <AuthCard
          title="Welcome Back!"
          subtitle="Login to continue your adventure"
        >
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="login-options">
              <a href="#">Forgot Password?</a>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <p className="signup-prompt">
              Don&apos;t have an account?{' '}
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault()
                  onSignup()
                }}
              >
                Sign Up
              </a>
            </p>
          </form>
        </AuthCard>
      </section>
    </main>
  )
}

export default Login
