import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import * as Database from '../services/database';

export type Lancamento = {
  id?: number;
  descricao: string;
  valor: number;
  data: string;
  tipo: 'receita' | 'despesa';
  segmento: string;
  pago: boolean;
};

type LancamentosContextType = {
  lancamentos: Lancamento[];
  adicionarLancamento: (l: Omit<Lancamento, 'id'>) => Promise<void>;
  atualizarLancamento: (l: Lancamento) => Promise<void>;
  excluirLancamento: (id: number) => Promise<void>;
  togglePago: (id: number, pago: boolean) => Promise<void>;
  carregando: boolean;
  lancamentoEditando: Lancamento | null;
  setLancamentoEditando: (l: Lancamento | null) => void;
};

const LancamentosContext = createContext<LancamentosContextType | undefined>(undefined);

export function useLancamentos() {
  const ctx = useContext(LancamentosContext);
  if (!ctx) throw new Error('useLancamentos deve ser usado dentro do LancamentosProvider');
  return ctx;
}

export function LancamentosProvider({ children }: { children: ReactNode }) {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [lancamentoEditando, setLancamentoEditando] = useState<Lancamento | null>(null);

  useEffect(() => {
    inicializarDatabase();
  }, []);

  async function inicializarDatabase() {
    try {
      await Database.initDatabase();
      await carregarLancamentos();
    } catch (error) {
      console.error('Erro ao inicializar:', error);
    } finally {
      setCarregando(false);
    }
  }

  async function carregarLancamentos() {
    try {
      const dados = await Database.obterTodosLancamentos();
      setLancamentos(dados);
    } catch (error) {
      console.error('Erro ao carregar lançamentos:', error);
    }
  }

  async function adicionarLancamento(l: Omit<Lancamento, 'id'>) {
    try {
      const id = await Database.adicionarLancamento(l);
      await carregarLancamentos();
    } catch (error) {
      console.error('Erro ao adicionar lançamento:', error);
      throw error;
    }
  }

  async function atualizarLancamento(l: Lancamento) {
    try {
      await Database.atualizarLancamento(l);
      await carregarLancamentos();
      setLancamentoEditando(null);
    } catch (error) {
      console.error('Erro ao atualizar lançamento:', error);
      throw error;
    }
  }

  async function excluirLancamento(id: number) {
    try {
      await Database.excluirLancamento(id);
      await carregarLancamentos();
    } catch (error) {
      console.error('Erro ao excluir lançamento:', error);
      throw error;
    }
  }

  async function togglePago(id: number, pago: boolean) {
    try {
      await Database.toggleLancamentoPago(id, pago);
      await carregarLancamentos();
    } catch (error) {
      console.error('Erro ao atualizar status de pagamento:', error);
      throw error;
    }
  }

  return (
    <LancamentosContext.Provider value={{ 
      lancamentos, 
      adicionarLancamento, 
      atualizarLancamento,
      excluirLancamento,
      togglePago,
      carregando,
      lancamentoEditando,
      setLancamentoEditando
    }}>
      {children}
    </LancamentosContext.Provider>
  );
}
