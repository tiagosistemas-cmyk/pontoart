export type StatusVenda =
  | "PRODUZINDO"
  | "PINTURA"
  | "DESENHO"
  | "ENTREGUE"
  | "CANCELADO";

export type Canal = "ML" | "LOJA";
export type FormaPag = "ML" | "PIX" | "CARTAO" | "BOLETO";
export type FormaEnvio = "MERCADO ENVIOS" | "JEAN OU TRANSPORTADORA" | "RETIRADA";
export type UF = "SP" | "RJ" | "MG" | "ES" | "PR" | "SC" | "RS" | "DF" | "BA" | "GO";

export interface Cliente {
  id: string;
  nome: string;
  telefone?: string;
  cpf_cnpj?: string;
  email?: string;
  cep?: string;
  endereco?: string;
  numero?: string;
  bairro?: string;
  cidade?: string;
  uf?: UF;
  created_at?: string;
}

export interface Pedido {
  id: string;
  pago: boolean;
  falta?: number;
  nf_num?: string;
  data_venda: string;
  entregue_em?: string;
  status: StatusVenda;
  cliente_id: string;
  cliente?: Cliente;
  produto: string;
  vendeu: Canal;
  enviar_ate?: string;
  prazo_dias?: number;
  forma_pag?: FormaPag;
  forma_envio?: FormaEnvio;
  valor_venda: number;
  tarifa: number;
  taxa_envio: number;
  custo_serralheiro: number;
  serralheiro?: string;
  metragem_material?: number;
  custo_material?: number;
  pintura?: number;
  pintado?: boolean;
  ins_ofic_embal?: number;
  embalagem?: number;
  nf2?: number;
  invest_excedente?: number;
  tipo_invest?: string;
  total_custos: number;
  lucro: number;
  margem_pct: number;
  created_at?: string;
}

export interface DashboardStats {
  receita_total: number;
  lucro_total: number;
  margem_media: number;
  total_pedidos: number;
  pedidos_no_prazo: number;
  pedidos_atrasados: number;
  por_status: Record<StatusVenda, number>;
  por_canal: Record<Canal, number>;
  por_uf: Partial<Record<UF, number>>;
}
