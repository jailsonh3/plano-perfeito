const { Router } = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/auth");

const router = Router();

const ADMIN_SENHA_HASH = process.env.ADMIN_SENHA_HASH || bcrypt.hashSync("infoweb2026", 10);

router.post("/login", async (req, res) => {
  const { senha } = req.body;

  if (!senha || typeof senha !== "string") {
    return res.status(400).json({ erro: "Senha é obrigatória" });
  }

  try {
    const valida = await bcrypt.compare(senha, ADMIN_SENHA_HASH);
    if (!valida) {
      return res.status(401).json({ erro: "Senha inválida" });
    }

    const token = jwt.sign({ autenticado: true }, JWT_SECRET, { expiresIn: "24h" });
    return res.json({ token });
  } catch {
    return res.status(500).json({ erro: "Erro interno" });
  }
});

module.exports = router;
