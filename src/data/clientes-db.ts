import initSqlJs, { type Database } from "sql.js";

export type Contrato = {
  id: string;
  categoria: string;
  cliente: string;
  cidade: string;
  ciclo: number;
  grupo: number;
  valor: string;
};

const isBrowser = typeof window !== "undefined";
let dbPromise: Promise<Database> | null = null;

async function getDB(): Promise<Database> {
  if (!isBrowser) throw new Error("SQLite only available in browser");
  if (!dbPromise) {
    dbPromise = (async () => {
      const SQL = await initSqlJs({ locateFile: (file) => `/${file}` });
      const res = await fetch("/clientes.db");
      if (!res.ok) throw new Error(`DB fetch failed: ${res.status}`);
      const buf = await res.arrayBuffer();
      return new SQL.Database(new Uint8Array(buf));
    })();
  }
  return dbPromise;
}

function normalizar(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export async function buscarClientes(termo: string): Promise<Contrato[]> {
  if (!isBrowser) return [];

  const t = termo.trim();
  if (!t) return [];

  try {
    const db = await getDB();
    const termoNorm = `%${normalizar(t)}%`;

    const stmt = db.prepare(`
      SELECT id, categoria, cliente, cidade, ciclo, grupo, valor
      FROM clientes
      WHERE id LIKE ?
         OR cliente_norm LIKE ?
         OR cidade_norm LIKE ?
      LIMIT 100
    `);

    stmt.bind([`%${t}%`, termoNorm, termoNorm]);
    const rows: Contrato[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as unknown as Contrato);
    }
    stmt.free();
    return rows;
  } catch {
    return [];
  }
}
