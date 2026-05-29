import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SENHA = import.meta.env.VITE_CLIENTES_SENHA ?? "@Inf0w3b!2026#";
const STORAGE_KEY = "clientes-auth";

export function getAuthStatus(): boolean {
  if (typeof sessionStorage === "undefined") return false;
  return sessionStorage.getItem(STORAGE_KEY) === "true";
}

export function clearAuth(): void {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function ModalSenha({ open, onConfirm }: { open: boolean; onConfirm: () => void }) {
  const [senha, setSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErro(false);

    setTimeout(() => {
      if (senha === SENHA) {
        sessionStorage.setItem(STORAGE_KEY, "true");
        onConfirm();
      } else {
        setErro(true);
        setSenha("");
      }
      setLoading(false);
    }, 400);
  }

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="items-center text-center">
          <div
            className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl text-primary-foreground"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
          >
            <Lock className="h-6 w-6" />
          </div>
          <DialogTitle className="text-lg">Acesso restrito</DialogTitle>
          <p className="mb-1 text-sm text-muted-foreground">
            Digite a senha para acessar a base de clientes.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type={mostrar ? "text" : "password"}
              placeholder="Senha"
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value);
                setErro(false);
              }}
              className={erro ? "border-destructive pr-10" : "pr-10"}
              autoFocus
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setMostrar((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {mostrar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {erro && (
            <p className="text-center text-xs font-medium text-destructive">
              Senha inválida. Tente novamente.
            </p>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={!senha || loading}>
            {loading ? "Verificando..." : "Entrar"}
          </Button>

          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            <span>Base de clientes — Telecom Calc</span>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
