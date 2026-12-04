
import { useEffect, useState } from 'react'
import { auth } from '../config/firebase'
import '../styles/leaderboard.css'

type Player = {
  uid: string
  username: string
  score: number
}

const API_BASE_URL = 'http://localhost:5000/api'

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'all', label: 'All time' },
]

const initials = (name: string) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const formatScore = (score: number) => score.toLocaleString()

function UserIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  )
}

function Podium({ topThree }: { topThree: Player[] }) {
  const order = [1, 0, 2]
    .map((index) => ({ player: topThree[index], rank: index + 1 }))
    .filter((item) => item.player)

  return (
    <section className="lb-panel lb-podium" aria-label="Top three">
      <h2 className="lb-panel-title">Top Bananas</h2>

      <div className="lb-podium-stage">
        {order.map(({ player, rank }) => (
          <div key={player.uid} className={`lb-podium-spot lb-rank-${rank}`}>
            <div className="lb-podium-avatar">
              {initials(player.username)}
            </div>
            <div className="lb-podium-name">{player.username}</div>
            <div className="lb-podium-score">
              {formatScore(player.score)} pts
            </div>
            <div className="lb-podium-block">{rank}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function RankingsTable({
  players,
  startRank,
  currentUserId,
}: {
  players: Player[]
  startRank: number
  currentUserId: string | null
}) {
  return (
    <section className="lb-panel lb-rankings" aria-label="Rankings">
      <div className="lb-row lb-row-head">
        <span>Rank</span>
        <span>Player</span>
        <span className="lb-num">Score</span>
      </div>

      <ol className="lb-list">
        {players.map((player, index) => {
          const isYou = player.uid === currentUserId

          return (
            <li
              key={player.uid}
              className={`lb-row lb-row-item${isYou ? ' is-you' : ''}`}
            >
              <span className="lb-rank">#{startRank + index}</span>

              <span className="lb-player">
                <span className="lb-avatar">
                  {initials(player.username)}
                </span>
                <span className="lb-name">
                  {player.username}
                  {isYou && ' (You)'}
                </span>
              </span>

              <span className="lb-num lb-score">
                {formatScore(player.score)}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function Leaderboard({
  onBack,
  onProfileClick,
  onTabChange,
}: {
  onBack: () => void
  onProfileClick?: () => void
  onTabChange?: (id: string) => void
}) {
  const [players, setPlayers] = useState<Player[]>([])
  const [tab, setTab] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const currentUserId = auth.currentUser?.uid ?? null

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        const response = await fetch(`${API_BASE_URL}/leaderboard`)

        if (!response.ok) {
          throw new Error('Failed to load leaderboard')
        }

        const data: Player[] = await response.json()
        setPlayers(data)
      } catch {
        setError('Could not load leaderboard. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }

    loadLeaderboard()
  }, [])

  const sorted = [...players].sort((a, b) => b.score - a.score)
  const topThree = sorted.slice(0, 3)
  const rest = sorted.slice(3)

  const handleTab = (id: string) => {
    setTab(id)
    onTabChange?.(id)
  }

  return (
    <div className="lb-page">
      <div className="lb-container">
        <header className="lb-header">
          <div className="lb-title-group">
            <button
              type="button"
              className="lb-profile"
              aria-label="Profile"
              onClick={onProfileClick}
            >
              <UserIcon />
            </button>

            <h1 className="lb-title">Leaderboard</h1>
          </div>

          <div className="lb-tabs" role="tablist">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`lb-tab${tab === item.id ? ' is-active' : ''}`}
                onClick={() => handleTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="lb-main">
          {isLoading ? (
            <p>Loading leaderboard...</p>
          ) : error ? (
            <p>{error}</p>
          ) : sorted.length === 0 ? (
            <p>No players found yet.</p>
          ) : (
            <>
              <Podium topThree={topThree} />

              {rest.length > 0 && (
                <RankingsTable
                  players={rest}
                  startRank={4}
                  currentUserId={currentUserId}
                />
              )}
            </>
          )}
        </main>

        <footer className="lb-footer">
          Think Smart. Go Bananas!
        </footer>

       <button
  type="button"
  className="lb-back-button"
  onClick={onBack}
>
  <span className="lb-back-arrow">←</span>
  <span>Back to Home</span>
</button>
      </div>
    </div>
  )
}
