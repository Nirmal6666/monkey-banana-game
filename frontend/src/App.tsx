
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


type Page = 'splash' | 'login' | 'signup' | 'home' | 'gameplay'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('splash')
  const [playerName, setPlayerName] = useState('Player')

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [splashFinished, setSplashFinished] = useState(false)

  // Listen for Firebase authentication changes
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

    // Stop listening when App unmounts
    return () => unsubscribe()
  }, [])
   
  // Fetch verified player profile from backend
useEffect(() => {
  if (!authReady || !firebaseUser) return

  const fetchProfile = async () => {
    try {
      const profile = await getPlayerProfile()

      console.log('Verified player profile:', profile)
      if (profile.username) {
  setPlayerName(profile.username)
} 
    } catch (error) {
      console.error('Profile connection failed:', error)
    }
  }

  fetchProfile()
}, [authReady, firebaseUser])
  // Navigate according to authentication status
  useEffect(() => {
    if (authReady && splashFinished) {
      setCurrentPage(firebaseUser ? 'home' : 'login')
    }
  }, [firebaseUser, authReady, splashFinished])

  // Firebase logout
  const handleLogout = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  // Wait for splash and Firebase authentication check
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

    default:
      return <Login
        onSignup={() => setCurrentPage('signup')}
        onLogin={() => setCurrentPage('home')}
      />
  }
}

export default App
