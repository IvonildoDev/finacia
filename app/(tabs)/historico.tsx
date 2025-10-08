import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLancamentos } from '../../components/LancamentosContext';

const { width } = Dimensions.get('window');

// Função helper para converter data de string para Date
function parseData(dataStr: string): Date {
  if (dataStr.includes('-')) {
    // Formato ISO: YYYY-MM-DD
    return new Date(dataStr + 'T12:00:00');
  } else if (dataStr.includes('/')) {
    // Formato BR: DD/MM/YYYY
    const [dia, mes, ano] = dataStr.split('/');
    return new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia));
  }
  return new Date(dataStr);
}

// Função helper para formatar data para exibição
function formatarData(dataStr: string): string {
  if (dataStr.includes('/') && dataStr.split('/').length === 3) {
    // Já está no formato DD/MM/YYYY
    return dataStr;
  }
  // Converter para Date e formatar
  const data = parseData(dataStr);
  const dia = data.getDate().toString().padStart(2, '0');
  const mes = (data.getMonth() + 1).toString().padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

export default function HistoricoScreen() {
  const { lancamentos, carregando } = useLancamentos();
  const [mesFiltro, setMesFiltro] = useState('');
  const [anoFiltro, setAnoFiltro] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'receita' | 'despesa'>('todos');

  // Filtrar lançamentos por mês/ano e tipo
  const lancamentosFiltrados = useMemo(() => {
    return lancamentos.filter(lancamento => {
      const dataLancamento = parseData(lancamento.data);
      const mesLancamento = (dataLancamento.getMonth() + 1).toString().padStart(2, '0');
      const anoLancamento = dataLancamento.getFullYear().toString();

      const mesMatch = !mesFiltro || mesLancamento === mesFiltro;
      const anoMatch = !anoFiltro || anoLancamento === anoFiltro;
      const tipoMatch = tipoFiltro === 'todos' || lancamento.tipo === tipoFiltro;

      return mesMatch && anoMatch && tipoMatch;
    }).sort((a, b) => {
      const dateA = parseData(a.data).getTime();
      const dateB = parseData(b.data).getTime();
      return dateB - dateA;
    });
  }, [lancamentos, mesFiltro, anoFiltro, tipoFiltro]);

  // Calcular totais
  const totais = useMemo(() => {
    const receitas = lancamentosFiltrados.filter(l => l.tipo === 'receita').reduce((acc, l) => acc + l.valor, 0);
    const despesas = lancamentosFiltrados.filter(l => l.tipo === 'despesa').reduce((acc, l) => acc + l.valor, 0);
    const saldo = receitas - despesas;
    return { receitas, despesas, saldo };
  }, [lancamentosFiltrados]);

  const renderItem = ({ item }: { item: any }) => (
    <View style={[styles.itemContainer, item.pago && styles.itemPago]}>
      <View style={styles.itemHeader}>
        <View style={styles.itemIconContainer}>
          <Ionicons
            name={item.tipo === 'receita' ? 'trending-up' : 'trending-down'}
            size={24}
            color={item.tipo === 'receita' ? '#16a34a' : '#dc2626'}
          />
        </View>
        <View style={styles.itemInfo}>
          <Text style={styles.itemDescricao} numberOfLines={1}>{item.descricao}</Text>
          <View style={styles.itemMeta}>
            <Text style={styles.itemSegmento}>{item.segmento}</Text>
            <Text style={styles.itemData}>
              {formatarData(item.data)}
            </Text>
          </View>
        </View>
        <View style={styles.itemValorContainer}>
          <Text style={[styles.itemValor, item.tipo === 'receita' ? styles.valorReceita : styles.valorDespesa]}>
            {item.tipo === 'receita' ? '+' : '-'}R$ {item.valor.toFixed(2)}
          </Text>
          {item.pago && (
            <View style={styles.statusPago}>
              <Ionicons name="checkmark-circle" size={14} color="#16a34a" />
              <Text style={styles.statusText}>Pago</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  const meses = [
    { label: 'Todos', value: '' },
    { label: 'Jan', value: '01' },
    { label: 'Fev', value: '02' },
    { label: 'Mar', value: '03' },
    { label: 'Abr', value: '04' },
    { label: 'Mai', value: '05' },
    { label: 'Jun', value: '06' },
    { label: 'Jul', value: '07' },
    { label: 'Ago', value: '08' },
    { label: 'Set', value: '09' },
    { label: 'Out', value: '10' },
    { label: 'Nov', value: '11' },
    { label: 'Dez', value: '12' },
  ];

  const anos = [
    { label: 'Todos', value: '' }, // Adicionar opção "Todos"
    ...Array.from({ length: 5 }, (_, i) => {
      const ano = new Date().getFullYear() - i;
      return { label: ano.toString(), value: ano.toString() };
    })
  ];

  if (carregando) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Carregando histórico...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="time" size={32} color="#4A90E2" />
          <Text style={styles.headerTitle}>Histórico</Text>
          <Text style={styles.headerSubtitle}>Suas transações organizadas</Text>
        </View>

        {/* Filtros */}
        <View style={styles.filtrosContainer}>
          <Text style={styles.filtrosTitle}>Filtros</Text>

          <View style={styles.filtroRow}>
            <Text style={styles.filtroLabel}>Mês</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filtroScroll}
              contentContainerStyle={styles.filtroScrollContent}
            >
              {meses.map((mes) => (
                <TouchableOpacity
                  key={mes.value}
                  style={[styles.filtroButton, mesFiltro === mes.value && styles.filtroButtonAtivo]}
                  onPress={() => setMesFiltro(mes.value)}
                >
                  <Text style={[styles.filtroButtonText, mesFiltro === mes.value && styles.filtroButtonTextAtivo]}>
                    {mes.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filtroRow}>
            <Text style={styles.filtroLabel}>Ano</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filtroScroll}
              contentContainerStyle={styles.filtroScrollContent}
            >
              {anos.map((ano) => (
                <TouchableOpacity
                  key={ano.value}
                  style={[styles.filtroButton, anoFiltro === ano.value && styles.filtroButtonAtivo]}
                  onPress={() => setAnoFiltro(ano.value)}
                >
                  <Text style={[styles.filtroButtonText, anoFiltro === ano.value && styles.filtroButtonTextAtivo]}>
                    {ano.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filtroRow}>
            <Text style={styles.filtroLabel}>Tipo</Text>
            <View style={styles.tipoButtons}>
              {[
                { label: 'Todos', value: 'todos' as const },
                { label: 'Receitas', value: 'receita' as const },
                { label: 'Despesas', value: 'despesa' as const },
              ].map((tipo) => (
                <TouchableOpacity
                  key={tipo.value}
                  style={[styles.tipoButton, tipoFiltro === tipo.value && styles.tipoButtonAtivo]}
                  onPress={() => setTipoFiltro(tipo.value)}
                >
                  <Text style={[styles.tipoButtonText, tipoFiltro === tipo.value && styles.tipoButtonTextAtivo]}>
                    {tipo.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Totais - Cards Maiores e Melhorados */}
        <View style={styles.totaisWrapper}>
          <View style={[styles.totalCardGrande, styles.totalReceitasGrande]}>
            <View style={styles.totalHeaderGrande}>
              <View style={[styles.totalIconGrande, { backgroundColor: '#16a34a' }]}>
                <Ionicons name="trending-up" size={28} color="#fff" />
              </View>
              <Text style={styles.totalLabelGrande}>Total Receitas</Text>
            </View>
            <Text style={styles.totalValorGrande}>R$ {totais.receitas.toFixed(2)}</Text>
            <Text style={styles.totalSubtext}>
              {lancamentosFiltrados.filter(l => l.tipo === 'receita').length} lançamento(s)
            </Text>
          </View>

          <View style={[styles.totalCardGrande, styles.totalDespesasGrande]}>
            <View style={styles.totalHeaderGrande}>
              <View style={[styles.totalIconGrande, { backgroundColor: '#dc2626' }]}>
                <Ionicons name="trending-down" size={28} color="#fff" />
              </View>
              <Text style={styles.totalLabelGrande}>Total Despesas</Text>
            </View>
            <Text style={styles.totalValorGrande}>R$ {totais.despesas.toFixed(2)}</Text>
            <Text style={styles.totalSubtext}>
              {lancamentosFiltrados.filter(l => l.tipo === 'despesa').length} lançamento(s)
            </Text>
          </View>

          <View style={[styles.totalCardGrande, styles.totalSaldoGrande, totais.saldo < 0 && styles.totalSaldoNegativo]}>
            <View style={styles.totalHeaderGrande}>
              <View style={[styles.totalIconGrande, { backgroundColor: totais.saldo >= 0 ? '#3b82f6' : '#fff' }]}>
                <Ionicons name="wallet" size={28} color={totais.saldo >= 0 ? '#fff' : '#dc2626'} />
              </View>
              <Text style={[styles.totalLabelGrande, totais.saldo < 0 && { color: '#fff' }]}>Saldo Atual</Text>
            </View>
            <Text style={[styles.totalValorGrande, totais.saldo < 0 && { color: '#fff' }]}>
              R$ {totais.saldo.toFixed(2)}
            </Text>
            <Text style={[styles.totalSubtext, totais.saldo < 0 && { color: '#fecaca' }]}>
              {totais.saldo >= 0 ? 'Positivo' : 'Negativo'}
            </Text>
          </View>
        </View>

        {/* Lista de Lançamentos */}
        <View style={styles.listaContainer}>
          <View style={styles.listaHeader}>
            <Text style={styles.listaTitle}>Transações</Text>
            <Text style={styles.listaCount}>({lancamentosFiltrados.length})</Text>
          </View>

          {lancamentosFiltrados.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <Ionicons name="document-text-outline" size={48} color="#ccc" />
              </View>
              <Text style={styles.emptyText}>Nenhuma transação encontrada</Text>
              <Text style={styles.emptySubtext}>Tente ajustar os filtros acima</Text>
            </View>
          ) : (
            <FlatList
              data={lancamentosFiltrados}
              renderItem={renderItem}
              keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              contentContainerStyle={styles.flatListContent}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const pastel = {
  azul: '#A7C7E7',
  verde: '#B7E7A7',
  lilas: '#D1B3FF',
  amarelo: '#FFF6A7',
  rosa: '#FFD1DC',
  cinza: '#F5F6FA',
  cinzaBorda: '#D1D5DB',
  azulEscuro: '#4A90E2',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: pastel.cinza,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  loadingText: {
    marginTop: 16,
    color: '#4A90E2',
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
    marginTop: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  filtrosContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  filtrosTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
    marginBottom: 20,
    textAlign: 'center',
  },
  filtroRow: {
    marginBottom: 20,
  },
  filtroLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  filtroScroll: {
    marginHorizontal: -4,
  },
  filtroScrollContent: {
    paddingHorizontal: 4,
  },
  filtroButton: {
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minWidth: 60,
    alignItems: 'center',
  },
  filtroButtonAtivo: {
    backgroundColor: pastel.azul,
    borderColor: pastel.azul,
  },
  filtroButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  filtroButtonTextAtivo: {
    color: '#fff',
    fontWeight: '600',
  },
  tipoButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tipoButton: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tipoButtonAtivo: {
    backgroundColor: pastel.azul,
    borderColor: pastel.azul,
  },
  tipoButtonText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  tipoButtonTextAtivo: {
    color: '#fff',
    fontWeight: '600',
  },
  totaisWrapper: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  totalCardGrande: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  totalReceitasGrande: {
    backgroundColor: '#f0fdf4',
    borderLeftWidth: 6,
    borderLeftColor: '#16a34a',
  },
  totalDespesasGrande: {
    backgroundColor: '#fef2f2',
    borderLeftWidth: 6,
    borderLeftColor: '#dc2626',
  },
  totalSaldoGrande: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 6,
    borderLeftColor: '#3b82f6',
  },
  totalSaldoNegativo: {
    backgroundColor: '#dc2626',
    borderLeftColor: '#991b1b',
  },
  totalHeaderGrande: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalIconGrande: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  totalLabelGrande: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '600',
    flex: 1,
  },
  totalValorGrande: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  totalSubtext: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  listaContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  listaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  listaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
  },
  listaCount: {
    fontSize: 14,
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  flatListContent: {
    paddingBottom: 10,
  },
  itemContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  itemPago: {
    backgroundColor: '#f0fdf4',
    borderLeftWidth: 4,
    borderLeftColor: '#16a34a',
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  itemIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemDescricao: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemSegmento: {
    fontSize: 12,
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  itemData: {
    fontSize: 12,
    color: '#64748b',
  },
  itemValorContainer: {
    alignItems: 'flex-end',
  },
  itemValor: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  valorReceita: {
    color: '#16a34a',
  },
  valorDespesa: {
    color: '#dc2626',
  },
  statusPago: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  statusText: {
    fontSize: 11,
    color: '#166534',
    marginLeft: 4,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginTop: 8,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
});