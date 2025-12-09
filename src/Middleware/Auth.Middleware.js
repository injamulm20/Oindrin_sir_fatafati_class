import jwt from "jsonwebtoken"

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    const token = authHeader?.split(" ")[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No token provided"
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded // expected: { id: "...", iat: ..., exp: ... }
    next()
  } catch (error) {
    console.error("Auth middleware error:", error)
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token"
    })
  }
}
