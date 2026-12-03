
import { useState } from 'react'
import type { FormEvent } from 'react'

import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { auth } from '../config/firebase'

import Brand from '../components/Brand'
import AuthCard from '../components/AuthCard'
import '../styles/auth.css'

type SignupProps = {
  onLogin: () => void
  onSignupSuccess: (username: string) => void
}

function Signup({ onLogin, onSignupSuccess }: SignupProps) {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const data = new FormData(event.currentTarget)

    const username = String(data.get('username')).trim()
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const confirmPassword = String(data.get('confirmPassword'))

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError('')
    setLoading(true)

    try {
      // Create Firebase user account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      // Save username as Firebase display name
      await updateProfile(userCredential.user, {
        displayName: username,
      })

      // Continue to the game
      onSignupSuccess(username)

    } catch (error) {
      const firebaseError = error as { code?: string }

      switch (firebaseError.code) {
        case 'auth/email-already-in-use':
          setError('This email is already registered.')
          break

        case 'auth/invalid-email':
          setError('Please enter a valid email address.')
          break

        case 'auth/weak-password':
          setError('Password must contain at least 6 characters.')
          break

        case 'auth/network-request-failed':
          setError('Network error. Please check your connection.')
          break

        default:
          setError('Registration failed. Please try again.')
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
          title="Create Account"
          subtitle="Join Banana Buddy and start your adventure"
        >
          <form className="signup-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Enter your username"
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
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
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
              />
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
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>

            <p className="signup-prompt">
              Already have an account?{' '}
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault()
                  onLogin()
                }}
              >
                Login
              </a>
            </p>
          </form>
        </AuthCard>
      </section>
    </main>
  )
}

export default Signup
