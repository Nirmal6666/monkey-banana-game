
export async function getPlayer(username: string) {
  const response = await fetch(
    `http://localhost:5000/api/test-player/${encodeURIComponent(username)}`
  )

  if (!response.ok) {
    throw new Error('Could not retrieve player')
  }

  return response.json()
}
