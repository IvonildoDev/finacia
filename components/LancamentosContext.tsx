import React, { createContext, ReactNode, useContext, useState } from 'react';

export type Lancamento = {
  id: string;
  descricao: string;
  valor: number;
  data: string;
  tipo: 'receita' | 'despesa';
  segmento: string;
};

type LancamentosContextType = {
  lancamentos: Lancamento[];
  adicionarLancamento: (l: Omit<Lancamento, 'id'>) => void;
};

const LancamentosContext = createContext<LancamentosContextType | undefined>(undefined);

export function useLancamentos() {
  const ctx = useContext(LancamentosContext);
  if (!ctx) throw new Error('useLancamentos deve ser usado dentro do LancamentosProvider');
  return ctx;
}

export function LancamentosProvider({ children }: { children: ReactNode }) {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);

  function adicionarLancamento(l: Omit<Lancamento, 'id'>) {
    setLancamentos(prev => [
      { ...l, id: Date.now().toString() },
      ...prev,
    ]);
  }

  return (
    <LancamentosContext.Provider value={{ lancamentos, adicionarLancamento }}>
      {children}
    </LancamentosContext.Provider>
  );
}
