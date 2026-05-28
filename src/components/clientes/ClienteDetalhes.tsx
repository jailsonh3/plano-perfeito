import { Hash, MapPin, Tag, RefreshCw, Users, DollarSign, User } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Contrato } from "@/data/clientes-db";

type Props = {
  cliente: Contrato | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-card/50 p-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
        <div className="mt-0.5 break-words text-sm font-medium text-foreground">
          {value}
        </div>
      </div>
    </div>
  );
}

export function ClienteDetalhes({ cliente, open, onOpenChange }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Detalhes do cliente</SheetTitle>
          <SheetDescription>
            Informações completas do contrato selecionado.
          </SheetDescription>
        </SheetHeader>

        {cliente && (
          <div className="mt-6 space-y-3">
            <div
              className="rounded-xl p-4 text-primary-foreground"
              style={{ background: "var(--gradient-primary)" }}
            >
              <div className="text-xs opacity-80">Cliente</div>
              <div className="mt-1 text-lg font-semibold leading-tight">
                {cliente.cliente}
              </div>
              <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-xs">
                <Hash className="h-3 w-3" />
                {cliente.id}
              </div>
            </div>

            <Row icon={Tag} label="Categoria" value={cliente.categoria} />
            <Row icon={MapPin} label="Cidade" value={cliente.cidade} />
            <div className="grid grid-cols-2 gap-3">
              <Row icon={RefreshCw} label="Ciclo" value={cliente.ciclo} />
              <Row icon={Users} label="Grupo" value={cliente.grupo} />
            </div>
            <Row
              icon={DollarSign}
              label="Valor do contrato"
              value={<span className="text-primary">R$ {cliente.valor}</span>}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}