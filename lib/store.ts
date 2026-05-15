"use client";
import { useState, useEffect, useCallback } from "react";
import { Pedido, Cliente, DashboardStats } from "./types";
import { PEDIDOS_SEED, CLIENTES_SEED } from "./seed-data";

// In-memory store (replaced by Supabase when configured)
let pedidosStore: Pedido[] = PEDIDOS_SEED.map((p) => ({
  ...p,
  cliente: CLIENTES_SEED.find((c) => c.id === p.cliente_id),
}));
let clientesStore: Cliente[] = CLIENTES_SEED;
let listeners: (() => void)[] = [];

function notify() {
  listeners.forEach((fn) => fn());
}

export function usePedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>(pedidosStore);

  useEffect(() => {
    const fn = () => setPedidos([...pedidosStore]);
    listeners.push(fn);
    return () => {
      listeners = listeners.filter((l) => l !== fn);
    };
  }, []);

  const addPedido = useCallback((p: Omit<Pedido, "id" | "created_at">) => {
    const novo: Pedido = {
      ...p,
      id: `p${Date.now()}`,
      created_at: new Date().toISOString(),
      cliente: clientesStore.find((c) => c.id === p.cliente_id),
    };
    pedidosStore = [novo, ...pedidosStore];
    notify();
  }, []);

  const updatePedido = useCallback((id: string, changes: Partial<Pedido>) => {
    pedidosStore = pedidosStore.map((p) =>
      p.id === id ? { ...p, ...changes, cliente: clientesStore.find((c) => c.id === (changes.cliente_id || p.cliente_id)) } : p
    );
    notify();
  }, []);

  const deletePedido = useCallback((id: string) => {
    pedidosStore = pedidosStore.filter((p) => p.id !== id);
    notify();
  }, []);

  return { pedidos, addPedido, updatePedido, deletePedido };
}

export function useClientes() {
  const [clientes, setClientes] = useState<Cliente[]>(clientesStore);

  useEffect(() => {
    const fn = () => setClientes([...clientesStore]);
    listeners.push(fn);
    return () => {
      listeners = listeners.filter((l) => l !== fn);
    };
  }, []);

  const addCliente = useCallback((c: Omit<Cliente, "id" | "created_at">) => {
    const novo: Cliente = { ...c, id: `c${Date.now()}`, created_at: new Date().toISOString() };
    clientesStore = [novo, ...clientesStore];
    notify();
  }, []);

  const updateCliente = useCallback((id: string, changes: Partial<Cliente>) => {
    clientesStore = clientesStore.map((c) => (c.id === id ? { ...c, ...changes } : c));
    notify();
  }, []);

  return { clientes, addCliente, updateCliente };
}

export function useDashboard(pedidos: Pedido[]): DashboardStats {
  const receita_total = pedidos.reduce((s, p) => s + p.valor_venda, 0);
  const lucro_total = pedidos.reduce((s, p) => s + p.lucro, 0);
  const margem_media = receita_total > 0 ? (lucro_total / receita_total) * 100 : 0;
  const hoje = new Date().getTime();

  const por_status = pedidos.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const por_canal = pedidos.reduce((acc, p) => {
    acc[p.vendeu] = (acc[p.vendeu] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const por_uf = pedidos.reduce((acc, p) => {
    const uf = p.cliente?.uf;
    if (uf) acc[uf] = (acc[uf] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pedidos_atrasados = pedidos.filter((p) => {
    if (!p.enviar_ate || p.status === "ENTREGUE") return false;
    return new Date(p.enviar_ate).getTime() < hoje;
  }).length;

  return {
    receita_total,
    lucro_total,
    margem_media,
    total_pedidos: pedidos.length,
    pedidos_no_prazo: pedidos.length - pedidos_atrasados,
    pedidos_atrasados,
    por_status: por_status as DashboardStats["por_status"],
    por_canal: por_canal as DashboardStats["por_canal"],
    por_uf: por_uf as DashboardStats["por_uf"],
  };
}

export function calcCustos(p: Partial<Pedido>): Pick<Pedido, "total_custos" | "lucro" | "margem_pct"> {
  const total_custos =
    (p.tarifa || 0) +
    (p.taxa_envio || 0) +
    (p.custo_serralheiro || 0) +
    (p.custo_material || 0) +
    (p.pintura || 0) +
    (p.ins_ofic_embal || 0) +
    (p.embalagem || 0) +
    (p.nf2 || 0) +
    (p.invest_excedente || 0);
  const lucro = (p.valor_venda || 0) - total_custos;
  const margem_pct = (p.valor_venda || 0) > 0 ? (lucro / (p.valor_venda || 1)) * 100 : 0;
  return { total_custos, lucro, margem_pct };
}
