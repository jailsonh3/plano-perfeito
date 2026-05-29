const Database = require("better-sqlite3");
const path = require("path");
const { baseDadosContratos } = require("./cliente_db");

const DB_PATH = path.join(__dirname, "clientes.db");

function importar() {
  const db = new Database(DB_PATH);

  db.exec(`
    CREATE TABLE IF NOT EXISTS clientes (
      id TEXT PRIMARY KEY,
      categoria TEXT,
      cliente TEXT,
      cidade TEXT,
      ciclo INTEGER,
      grupo INTEGER,
      valor TEXT
    )
  `);

  const stmt = db.prepare(`
    INSERT OR REPLACE INTO clientes (id, categoria, cliente, cidade, ciclo, grupo, valor)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((registros) => {
    for (const r of registros) {
      stmt.run(r.id, r.categoria, r.cliente, r.cidade, r.ciclo, r.grupo, r.valor);
    }
  });

  insertMany(baseDadosContratos);

  const total = db.prepare("SELECT COUNT(*) as count FROM clientes").get();
  console.log(`✅ ${total.count} clientes importados`);

  db.close();
}

importar();
