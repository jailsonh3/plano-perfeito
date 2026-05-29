import { useState } from "react";
import { Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { login } from "@/lib/api";

type Props = {
  onAuth: () => void;
};

export function ModalSenha({ onAuth }: Props) {
  const [senha, setSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!senha) return;

    setCarregando(true);
    setErro("");

    try {
      await login(senha);
      onAuth();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao autenticar");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Dialog open={true} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader className="items-center text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle>Acesso restrito</DialogTitle>
          <DialogDescription>
            Digite a senha para acessar a base de clientes antigos.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type={mostrar ? "text" : "password"}
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="h-11 pr-10"
              autoFocus
              disabled={carregando}
            />
            <button
              type="button"
              onClick={() => setMostrar(!mostrar)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {mostrar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {erro && (
            <p className="text-center text-xs text-destructive">{erro}</p>
          )}

          <Button type="submit" className="w-full h-11" disabled={carregando || !senha}>
            {carregando ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Autenticando...
              </>
            ) : (
              "Acessar"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
