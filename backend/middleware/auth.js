const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "fin-tool-secret-change-in-production";

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ erro: "Token não fornecido" });
  }

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ erro: "Token inválido ou expirado" });
  }
}

module.exports = { authMiddleware, JWT_SECRET };
