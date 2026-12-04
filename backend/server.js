const express = require('express')
const cors = require('cors')
const { randomUUID } = require('crypto')

const app = express()
const PORT = 5000

const verifyFirebaseToken = require('./authMiddleware')
const connectDB = require('./database')

// Allow requests from our React frontend
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174']
}))

app.use(express.json())

// Debug incoming frontend requests
app.use((req, res, next) => {
  console.log('Incoming request:', req.method, req.url)
  next()
})

app.get('/test', (req, res) => {
  res.send('Backend routes are working!')
})

// Timer configuration
app.get('/api/timer-config', (req, res) => {
  res.json({
    timeLimit: 30
  })
})

// Test reading player data from MongoDB
app.get('/api/test-player/:username', async (req, res) => {
  try {
    const db = await connectDB()

    const player = await db.collection('players').findOne({
      username: req.params.username
    })

    if (!player) {
      return res.status(404).json({
        message: 'Player not found'
      })
    }

    res.json(player)

  } catch (error) {
    console.error('Error reading player:', error)

    res.status(500).json({
      message: 'Could not retrieve player'
    })
  }
})

// Store puzzle solutions on the backend
const activePuzzles = new Map()

// Generate a new puzzle
app.get('/api/puzzle', async (req, res) => {
  try {
    const response = await fetch(
      'https://marcconrad.com/uob/banana/api.php?out=json&base64=no'
    )

    if (!response.ok) {
      throw new Error('Puzzle API request failed')
    }

    const data = await response.json()

    if (!data.question || data.solution === undefined) {
      throw new Error('Invalid puzzle data')
    }

    const puzzleId = randomUUID()

    activePuzzles.set(puzzleId, data.solution)

    res.json({
      puzzleId,
      imageUrl: data.question
    })

  } catch (error) {
    console.error('Error fetching puzzle:', error)

    res.status(502).json({
      message: 'Could not generate a puzzle right now.'
    })
  }
})

// Check the player's answer
app.post('/api/puzzle/answer', verifyFirebaseToken, async (req, res) => {
  try {
    const { puzzleId, answer } = req.body

    if (!puzzleId || answer === undefined || !Number.isFinite(Number(answer))) {
      return res.status(400).json({
        message: 'Valid puzzleId and answer are required.'
      })
    }

    const solution = activePuzzles.get(puzzleId)

    if (solution === undefined) {
      return res.status(404).json({
        message: 'Puzzle not found or already completed.'
      })
    }

    const db = await connectDB()

    const player = await db.collection('players').findOne({
      uid: req.user.uid
    })

    if (!player) {
      return res.status(404).json({
        message: 'Player not found.'
      })
    }

    const correct = Number(answer) === Number(solution)

    if (correct) {
      activePuzzles.delete(puzzleId)

      await db.collection('players').updateOne(
        { uid: req.user.uid },
        { $inc: { score: 10 } }
      )
    }

    const updatedPlayer = await db.collection('players').findOne({
      uid: req.user.uid
    })

    res.json({
      correct,
      score: updatedPlayer.score
    })

  } catch (error) {
    console.error('Error checking puzzle answer:', error)

    res.status(500).json({
      message: 'Could not check puzzle answer.'
    })
  }
})

// Firebase authentication and MongoDB player profile
app.get('/api/auth/profile', verifyFirebaseToken, async (req, res) => {
  try {
    const db = await connectDB()

    await db.collection('players').updateOne(
      { uid: req.user.uid },
      {
        $setOnInsert: {
          uid: req.user.uid,
          username: req.user.name || 'Player',
          email: req.user.email,
          score: 0,
          createdAt: new Date()
        }
      },
      { upsert: true }
    )

    const player = await db.collection('players').findOne({
      uid: req.user.uid
    })

    console.log('MongoDB player:', player)

    res.json({
      message: 'Authentication successful!',
      uid: req.user.uid,
      email: req.user.email,
      username: req.user.name
    })

  } catch (error) {
    console.error('Error retrieving player:', error)

    res.status(500).json({
      message: 'Could not retrieve player'
    })
  }
})

// Get leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const db = await connectDB()

    const players = await db.collection('players')
      .find(
        {},
        {
          projection: {
            _id: 0,
            uid: 1,
            username: 1,
            score: 1
          }
        }
      )
      .sort({ score: -1 })
      .toArray()

    res.json(players)

  } catch (error) {
    console.error('Error retrieving leaderboard:', error)

    res.status(500).json({
      message: 'Could not retrieve leaderboard'
    })
  }
})

// Start the backend server
async function startServer() {
  try {
    const db = await connectDB()

    console.log('Database selected:', db.databaseName)

    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`)
    })

  } catch (error) {
    console.error('Failed to start backend:', error)
    process.exit(1)
  }
}

startServer()