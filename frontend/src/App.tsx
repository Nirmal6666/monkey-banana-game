import { useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth'

import { getPlayerProfile } from './services/authService'
import { auth } from './config/firebase'

import Splash from './pages/Splash'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Home from './pages/Home'
import Gameplay from './pages/Gameplay'
import Leaderboard from './pages/Leaderboard'

type Page =
  | 'splash'
  | 'login'
  | 'signup'
  | 'home'
  | 'gameplay'
  | 'leaderboard'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('splash')
  const [playerName, setPlayerName] = useState('Player')

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [splashFinished, setSplashFinished] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user)

      setPlayerName(
        user?.displayName ||
        user?.email?.split('@')[0] ||
        'Player'
      )

      setAuthReady(true)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!authReady || !firebaseUser || currentPage !== 'home') {
      return
    }

    const fetchProfile = async () => {
      try {
        await firebaseUser.getIdToken(true)

        const profile = await getPlayerProfile()

        if (profile.username) {
          setPlayerName(profile.username)
        }
      } catch (error) {
        console.error('Profile connection failed:', error)
      }
    }

    fetchProfile()
  }, [authReady, firebaseUser, currentPage])

  useEffect(() => {
    if (!authReady || !splashFinished) return

    if (firebaseUser) {
      setCurrentPage((page) => (page === 'splash' ? 'home' : page))
    } else {
      setCurrentPage((page) => (page === 'signup' ? page : 'login'))
    }
  }, [firebaseUser, authReady, splashFinished])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setCurrentPage('login')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  if (!splashFinished || !authReady || currentPage === 'splash') {
    return (
      <Splash onDone={() => setSplashFinished(true)} />
    )
  }

  switch (currentPage) {
    case 'login':
      return (
        <Login
          onSignup={() => setCurrentPage('signup')}
          onLogin={() => setCurrentPage('home')}
        />
      )

    case 'signup':
      return (
        <Signup
          onLogin={() => setCurrentPage('login')}
          onSignupSuccess={(username) => {
            setPlayerName(username)
            setCurrentPage('home')
          }}
        />
      )

    case 'home':
      return (
        <Home
          playerName={playerName}
          onPlay={() => setCurrentPage('gameplay')}
          onLeaderboard={() => setCurrentPage('leaderboard')}
          onLogout={handleLogout}
        />
      )

    case 'gameplay':
      return (
        <Gameplay
          playerName={playerName}
          onBack={() => setCurrentPage('home')}
        />
      )

    case 'leaderboard':
      return (
        <Leaderboard
          onBack={() => setCurrentPage('home')}
        />
      )

    default:
      return (
        <Login
          onSignup={() => setCurrentPage('signup')}
          onLogin={() => setCurrentPage('home')}
        />
      )
  }
}

export default App