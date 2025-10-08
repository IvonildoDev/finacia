import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLancamentos } from '../../components/LancamentosContext';

export default function HomeScreen() {
  const router = useRouter();
  const { lancamentos } = useLancamentos();

  // Cálculos básicos para o dashboard
  const totalReceitas = lancamentos.filter(l => l.tipo === 'receita').reduce((acc, l) => acc + l.valor, 0);
  const totalDespesas = lancamentos.filter(l => l.tipo === 'despesa').reduce((acc, l) => acc + l.valor, 0);
  const saldo = totalReceitas - totalDespesas;
  const lancamentosPagos = lancamentos.filter(l => l.pago).length;
  const totalLancamentos = lancamentos.length;

  const navigateToTab = (tabName: string) => {
    router.push(`/${tabName}` as any);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Logo SVG personalizado */}
      <View style={styles.logoContainer}>
        <View style={styles.logoBackground}>
          <Ionicons name="wallet" size={60} color="#4A90E2" />
        </View>
        <View style={styles.logoTextContainer}>
          <Text style={styles.logoTextFinance}>Finance</Text>
          <Text style={styles.logoTextApp}>App</Text>
        </View>
        <Text style={styles.tagline}>Gerencie suas finanças com facilidade</Text>
      </View>

      {/* Cards de Resumo */}
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, styles.cardReceita]}>
          <Ionicons name="trending-up" size={24} color="#16a34a" />
          <Text style={styles.summaryLabel}>Receitas</Text>
          <Text style={styles.summaryValue}>R$ {totalReceitas.toFixed(2)}</Text>
        </View>

        <View style={[styles.summaryCard, styles.cardDespesa]}>
          <Ionicons name="trending-down" size={24} color="#dc2626" />
          <Text style={styles.summaryLabel}>Despesas</Text>
          <Text style={styles.summaryValue}>R$ {totalDespesas.toFixed(2)}</Text>
        </View>

        <View style={[styles.summaryCard, styles.cardSaldo]}>
          <Ionicons name="cash" size={24} color={saldo >= 0 ? "#16a34a" : "#dc2626"} />
          <Text style={styles.summaryLabel}>Saldo</Text>
          <Text style={[styles.summaryValue, { color: saldo >= 0 ? "#16a34a" : "#dc2626" }]}>
            R$ {saldo.toFixed(2)}
          </Text>
        </View>

        <View style={[styles.summaryCard, styles.cardPagos]}>
          <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
          <Text style={styles.summaryLabel}>Pagos</Text>
          <Text style={styles.summaryValue}>{lancamentosPagos}/{totalLancamentos}</Text>
        </View>
      </View>

      {/* Menu de Navegação */}
      <View style={styles.menuContainer}>
        <Text style={styles.menuTitle}>Menu Principal</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigateToTab('cadastro')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="add-circle" size={28} color="#1976D2" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuItemTitle}>Novo Lançamento</Text>
            <Text style={styles.menuItemSubtitle}>Adicione receitas ou despesas</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigateToTab('relatorio')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#F3E5F5' }]}>
            <Ionicons name="list" size={28} color="#7B1FA2" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuItemTitle}>Relatório</Text>
            <Text style={styles.menuItemSubtitle}>Visualize todos os lançamentos</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigateToTab('estatisticas')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#E8F5E8' }]}>
            <Ionicons name="bar-chart" size={28} color="#388E3C" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuItemTitle}>Estatísticas</Text>
            <Text style={styles.menuItemSubtitle}>Análises e gráficos detalhados</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigateToTab('historico')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#F3E5F5' }]}>
            <Ionicons name="time" size={28} color="#9C27B0" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuItemTitle}>Histórico</Text>
            <Text style={styles.menuItemSubtitle}>Todas as transações por período</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigateToTab('compras')}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="basket" size={28} color="#F57C00" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuItemTitle}>Lista de Compras</Text>
            <Text style={styles.menuItemSubtitle}>Organize suas compras</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Finance App v1.0</Text>
        <Text style={styles.footerSubtitle}>Seu controle financeiro na palma da mão</Text>
      </View>
    </ScrollView>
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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  logoBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 20,
  },
  logoTextContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  logoTextFinance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
    letterSpacing: 1,
  },
  logoTextApp: {
    fontSize: 24,
    fontWeight: '300',
    color: '#666',
    marginLeft: 8,
  },
  tagline: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  summaryCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardReceita: {
    borderLeftWidth: 4,
    borderLeftColor: '#16a34a',
  },
  cardDespesa: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  cardSaldo: {
    borderLeftWidth: 4,
    borderLeftColor: pastel.azulEscuro,
  },
  cardPagos: {
    borderLeftWidth: 4,
    borderLeftColor: '#16a34a',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  menuContainer: {
    marginBottom: 20,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  menuIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: pastel.azulEscuro,
  },
  footerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});