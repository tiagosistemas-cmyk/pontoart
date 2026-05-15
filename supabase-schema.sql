-- ════════════════════════════════════════════
--  Ponto Art – Schema Supabase
--  Cole no SQL Editor do seu projeto Supabase
-- ════════════════════════════════════════════

-- Clientes
create table if not exists clientes (
  id          uuid primary key default gen_random_uuid(),
  nome        text not null,
  telefone    text,
  cpf_cnpj    text,
  email       text,
  cep         text,
  endereco    text,
  numero      text,
  bairro      text,
  cidade      text,
  uf          text,
  created_at  timestamptz default now()
);

-- Pedidos
create table if not exists pedidos (
  id                  uuid primary key default gen_random_uuid(),
  pago                boolean default false,
  falta               numeric,
  nf_num              text,
  data_venda          date not null,
  entregue_em         date,
  status              text not null default 'PRODUZINDO',
  cliente_id          uuid references clientes(id) on delete set null,
  produto             text not null,
  vendeu              text not null default 'LOJA',
  enviar_ate          date,
  prazo_dias          int,
  forma_pag           text,
  forma_envio         text,
  valor_venda         numeric not null default 0,
  tarifa              numeric default 0,
  taxa_envio          numeric default 0,
  custo_serralheiro   numeric default 0,
  serralheiro         text,
  metragem_material   numeric,
  custo_material      numeric default 0,
  pintura             numeric default 0,
  pintado             boolean default false,
  ins_ofic_embal      numeric default 0,
  embalagem           numeric default 0,
  nf2                 numeric default 0,
  invest_excedente    numeric default 0,
  tipo_invest         text,
  total_custos        numeric default 0,
  lucro               numeric default 0,
  margem_pct          numeric default 0,
  created_at          timestamptz default now()
);

-- Habilitar RLS (Row Level Security) — desabilite se não usar auth
alter table clientes enable row level security;
alter table pedidos   enable row level security;

-- Política pública de leitura (ajuste para produção com auth)
create policy "public read clientes" on clientes for select using (true);
create policy "public write clientes" on clientes for all using (true);
create policy "public read pedidos"   on pedidos   for select using (true);
create policy "public write pedidos"  on pedidos   for all using (true);
