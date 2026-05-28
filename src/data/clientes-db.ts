export type Contrato = {
  id: string;
  categoria: string;
  cliente: string;
  cidade: string;
  ciclo: number;
  grupo: number;
  valor: string;
};

export const baseDadosContratos: Contrato[] = [
  {
    id: "12211",
    categoria: "Contratos PF - Mensal",
    cliente: "FRANCISCA RIBEIRO DE SOUSA",
    cidade: "Parnaíba",
    ciclo: 21,
    grupo: 1,
    valor: "74,90",
  },
  {
    id: "141528",
    categoria: "Contrato INFOWEB",
    cliente: "FRANCISCA DAS CHAGAS LOPES DE SOUSA",
    cidade: "Parnaíba",
    ciclo: 21,
    grupo: 1,
    valor: "89,90",
  },
];