import { Hash, MapPin, Tag, RefreshCw, Users, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Contrato } from "@/data/clientes-db";

type Props = {
  cliente: Contrato;
  onClick: () => void;
};

export function ClienteCard({ cliente, onClick }: Props) {
  return (
    <Card
      onClick={onClick}
      className="group cursor-pointer rounded-xl border-border/70 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold leading-tight">
              {cliente.cliente}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <Hash className="h-3 w-3" />
              {cliente.id}
            </p>
          </div>
        </div>
        <div className="shrink-0 rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
          R$ {cliente.valor}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 truncate">
          <Tag className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{cliente.categoria}</span>
        </span>
        <span className="flex items-center gap-1.5 truncate">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{cliente.cidade}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Ciclo {cliente.ciclo}
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" />
          Grupo {cliente.grupo}
        </span>
      </div>
    </Card>
  );
}