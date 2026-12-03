
const auth = require('./firebaseAdmin')

const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication token is required.'
    })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decodedToken = await auth.verifyIdToken(token)

    req.user = decodedToken

    next()
  } catch (error) {
    console.error('Firebase token verification failed:', error.message)

    return res.status(401).json({
      message: 'Invalid or expired authentication token.'
    })
  }
}

module.exports = verifyFirebaseToken
