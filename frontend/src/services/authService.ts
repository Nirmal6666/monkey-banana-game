
import { auth } from '../config/firebase'

const API_URL = 'http://localhost:5000'

export const getPlayerProfile = async () => {
  const currentUser = auth.currentUser

  if (!currentUser) {
    throw new Error('No authenticated user found.')
  }

  // Get Firebase ID token
  const token = await currentUser.getIdToken()

  // Send token to backend
  const response = await fetch(`${API_URL}/api/auth/profile`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.message || 'Could not fetch player profile.')
  }

  return response.json()
}
