const { Router } = require("express");
const Database = require("better-sqlite3");
const path = require("path");
const { authMiddleware } = require("../middleware/auth");

const router = Router();

const DB_PATH = path.join(__dirname, "../database/clientes.db");

function normalizar(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function getDb() {
  const db = new Database(DB_PATH);

  db.function("normalizar", (s) => {
    if (!s || typeof s !== "string") return "";
    return normalizar(s);
  });

  return db;
}

router.get("/", authMiddleware, (req, res) => {
  const busca = (req.query.busca || "").trim();

  if (busca.length < 3) {
    return res.status(400).json({ erro: "Mínimo de 3 caracteres para busca" });
  }

  const ip = req.ip || req.connection?.remoteAddress || "unknown";
  console.log(`[${new Date().toISOString()}] IP ${ip} buscou: "${busca}"`);

  const buscaNorm = normalizar(busca);
  const likeParam = `%${busca}%`;
  const likeNormParam = `%${buscaNorm}%`;

  let db;
  try {
    db = getDb();
    const stmt = db.prepare(`
      SELECT * FROM clientes
      WHERE id LIKE ?
         OR normalizar(cliente) LIKE ?
         OR normalizar(cidade) LIKE ?
      LIMIT 20
    `);

    const resultados = stmt.all(likeParam, likeNormParam, likeNormParam);
    return res.json({ resultados, total: resultados.length });
  } catch (err) {
    console.error("Erro na busca:", err);
    return res.status(500).json({ erro: "Erro interno na busca" });
  } finally {
    if (db) db.close();
  }
});

module.exports = router;
