import * as SQLite from 'expo-sqlite';

export interface Lancamento {
  id?: number;
  tipo: 'receita' | 'despesa';
  descricao: string;
  valor: number;
  data: string;
  segmento: string;
  pago: boolean;
}

export interface ItemCompra {
  id?: number;
  nome: string;
  quantidade: string;
  categoria: string;
  comprado: boolean;
}

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async (): Promise<void> => {
  try {
    db = await SQLite.openDatabaseAsync('finance.db');
    
    // Criar tabela de lançamentos financeiros
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS lancamentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        descricao TEXT NOT NULL,
        valor REAL NOT NULL,
        data TEXT NOT NULL,
        segmento TEXT NOT NULL,
        pago INTEGER NOT NULL DEFAULT 0
      );
    `);
    
    // Criar tabela de itens de compra
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS itens_compra (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        quantidade TEXT NOT NULL,
        categoria TEXT NOT NULL,
        comprado INTEGER NOT NULL DEFAULT 0
      );
    `);
    
    // Migração: Adicionar coluna 'pago' se não existir
    try {
      const tableInfo = await db.getAllAsync<any>('PRAGMA table_info(lancamentos)');
      const pagoColumnExists = tableInfo.some((col: any) => col.name === 'pago');
      
      if (!pagoColumnExists) {
        await db.execAsync('ALTER TABLE lancamentos ADD COLUMN pago INTEGER NOT NULL DEFAULT 0');
        console.log('Coluna "pago" adicionada à tabela lancamentos');
      }
    } catch (migrationError) {
      console.log('Migração da coluna pago:', migrationError);
    }
    
    console.log('Banco de dados finance.db inicializado com sucesso');
  } catch (error) {
    console.error('Erro ao inicializar banco de dados:', error);
    throw error;
  }
};

export const adicionarLancamento = async (lancamento: Omit<Lancamento, 'id'>): Promise<number> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    const result = await db.runAsync(
      'INSERT INTO lancamentos (tipo, descricao, valor, data, segmento, pago) VALUES (?, ?, ?, ?, ?, ?)',
      [lancamento.tipo, lancamento.descricao, lancamento.valor, lancamento.data, lancamento.segmento, lancamento.pago ? 1 : 0]
    );
    
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Erro ao adicionar lançamento:', error);
    throw error;
  }
};

export const obterTodosLancamentos = async (): Promise<Lancamento[]> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    const result = await db.getAllAsync<any>('SELECT * FROM lancamentos ORDER BY data DESC');
    return result.map((item: any) => ({
      ...item,
      pago: item.pago === 1,
    }));
  } catch (error) {
    console.error('Erro ao obter lançamentos:', error);
    throw error;
  }
};

export const excluirLancamento = async (id: number): Promise<void> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    await db.runAsync('DELETE FROM lancamentos WHERE id = ?', [id]);
  } catch (error) {
    console.error('Erro ao excluir lançamento:', error);
    throw error;
  }
};

export const atualizarLancamento = async (lancamento: Lancamento): Promise<void> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  if (!lancamento.id) throw new Error('ID do lançamento é obrigatório');
  
  try {
    await db.runAsync(
      'UPDATE lancamentos SET tipo = ?, descricao = ?, valor = ?, data = ?, segmento = ?, pago = ? WHERE id = ?',
      [lancamento.tipo, lancamento.descricao, lancamento.valor, lancamento.data, lancamento.segmento, lancamento.pago ? 1 : 0, lancamento.id]
    );
  } catch (error) {
    console.error('Erro ao atualizar lançamento:', error);
    throw error;
  }
};

export const toggleLancamentoPago = async (id: number, pago: boolean): Promise<void> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    await db.runAsync(
      'UPDATE lancamentos SET pago = ? WHERE id = ?',
      [pago ? 1 : 0, id]
    );
  } catch (error) {
    console.error('Erro ao atualizar status de pagamento:', error);
    throw error;
  }
};

// ==================== FUNÇÕES DE LISTA DE COMPRAS ====================

export const adicionarItemCompra = async (item: Omit<ItemCompra, 'id'>): Promise<number> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    const result = await db.runAsync(
      'INSERT INTO itens_compra (nome, quantidade, categoria, comprado) VALUES (?, ?, ?, ?)',
      [item.nome, item.quantidade, item.categoria, item.comprado ? 1 : 0]
    );
    
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Erro ao adicionar item de compra:', error);
    throw error;
  }
};

export const obterTodosItensCompra = async (): Promise<ItemCompra[]> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    const result = await db.getAllAsync<any>(
      'SELECT * FROM itens_compra ORDER BY categoria, nome'
    );
    
    // Converter comprado de número para boolean
    return result.map(item => ({
      id: item.id,
      nome: item.nome,
      quantidade: item.quantidade,
      categoria: item.categoria,
      comprado: item.comprado === 1,
    }));
  } catch (error) {
    console.error('Erro ao obter itens de compra:', error);
    throw error;
  }
};

export const toggleItemComprado = async (id: number, comprado: boolean): Promise<void> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    await db.runAsync(
      'UPDATE itens_compra SET comprado = ? WHERE id = ?',
      [comprado ? 1 : 0, id]
    );
  } catch (error) {
    console.error('Erro ao atualizar status do item:', error);
    throw error;
  }
};

export const excluirItemCompra = async (id: number): Promise<void> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    await db.runAsync('DELETE FROM itens_compra WHERE id = ?', [id]);
  } catch (error) {
    console.error('Erro ao excluir item de compra:', error);
    throw error;
  }
};

export const limparTodosItensCompra = async (): Promise<void> => {
  if (!db) throw new Error('Banco de dados não inicializado');
  
  try {
    await db.runAsync('DELETE FROM itens_compra');
  } catch (error) {
    console.error('Erro ao limpar lista de compras:', error);
    throw error;
  }
};
