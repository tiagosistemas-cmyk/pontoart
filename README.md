# Ponto Art — Sistema de Gestão de Pedidos

App Next.js para controle de pedidos, clientes e financeiro da Cavalcante Serralheria.

## Funcionalidades
- Dashboard com métricas de receita, lucro, margem e gráficos
- Pedidos com filtros, busca, criação/edição, cálculo automático de lucro
- Clientes com cadastro completo e link WhatsApp
- Indicador de prazo (no prazo / atrasado)
- Funciona offline (dados locais) ou com Supabase

## Deploy no Vercel (5 minutos)

1. Suba para o GitHub: `gh repo create ponto-art --public --push`
2. Acesse vercel.com/new → Import → Deploy (zero config!)

## Conectar Supabase (banco persistente)

1. Crie projeto em supabase.com (grátis)
2. Cole o SQL de supabase-schema.sql no SQL Editor
3. Configure .env.local com URL + anon key
4. Redeploy no Vercel com as mesmas variáveis

## Dev local
```
npm install
npm run dev
```
