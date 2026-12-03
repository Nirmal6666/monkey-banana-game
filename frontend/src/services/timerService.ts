const API_BASE_URL = 'http://localhost:5000/api'

export async function getTimerConfig(): Promise<{ timeLimit: number }> {
  const response = await fetch(`${API_BASE_URL}/timer-config`)

  if (!response.ok) {
    throw new Error('Failed to load timer configuration')
  }

  return response.json()
}