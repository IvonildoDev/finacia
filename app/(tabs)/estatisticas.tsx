
import React from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useLancamentos } from '../../components/LancamentosContext';

const screenWidth = Dimensions.get('window').width;

export default function EstatisticasScreen() {
  const { lancamentos, carregando } = useLancamentos();
  const totalReceitas = lancamentos.filter(l => l.tipo === 'receita').reduce((acc, l) => acc + l.valor, 0);
  const totalDespesas = lancamentos.filter(l => l.tipo === 'despesa').reduce((acc, l) => acc + l.valor, 0);
  const saldo = totalReceitas - totalDespesas;
  
  // Estatísticas de pagamento
  const totalLancamentos = lancamentos.length;
  const lancamentosPagos = lancamentos.filter(l => l.pago).length;
  const lancamentosNaoPagos = totalLancamentos - lancamentosPagos;
  const valorPago = lancamentos.filter(l => l.pago).reduce((acc, l) => acc + l.valor, 0);
  const valorNaoPago = lancamentos.filter(l => !l.pago).reduce((acc, l) => acc + l.valor, 0);
  const percentualPago = totalLancamentos > 0 ? (lancamentosPagos / totalLancamentos * 100).toFixed(1) : 0;

  if (carregando) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={{ marginTop: 16, color: '#4A90E2' }}>Carregando...</Text>
      </View>
    );
  }

  // Dados para gráfico de pizza de Receitas vs Despesas
  const pieDataFinanceiro = [
    {
      name: 'Receitas',
      population: totalReceitas,
      color: pastel.verde,
      legendFontColor: '#333',
      legendFontSize: 14,
    },
    {
      name: 'Despesas',
      population: totalDespesas,
      color: pastel.rosa,
      legendFontColor: '#333',
      legendFontSize: 14,
    },
  ];

  // Dados para gráfico de pizza de Pagamentos
  const pieDataPagamentos = [
    {
      name: 'Pagos',
      population: lancamentosPagos,
      color: pastel.verde,
      legendFontColor: '#333',
      legendFontSize: 14,
    },
    {
      name: 'Pendentes',
      population: lancamentosNaoPagos,
      color: pastel.rosa,
      legendFontColor: '#333',
      legendFontSize: 14,
    },
  ];

  // Dados para gráfico de pizza por segmento
  const despesasPorSegmento = lancamentos
    .filter(l => l.tipo === 'despesa')
    .reduce((acc, l) => {
      acc[l.segmento] = (acc[l.segmento] || 0) + l.valor;
      return acc;
    }, {} as Record<string, number>);

  const cores = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF'];
  const pieDataSegmentos = Object.entries(despesasPorSegmento).map(([segmento, valor], index) => ({
    name: segmento,
    population: valor,
    color: cores[index % cores.length],
    legendFontColor: '#333',
    legendFontSize: 12,
  }));

  const chartConfig = {
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.title}>Estatísticas de Gastos</Text>
      
      <View style={[styles.card, styles.cardReceita]}>
        <Text style={styles.label}>Total de Receitas:</Text>
        <Text style={styles.valorReceita}>R$ {totalReceitas.toFixed(2)}</Text>
      </View>
      <View style={[styles.card, styles.cardDespesa]}>
        <Text style={styles.label}>Total de Despesas:</Text>
        <Text style={styles.valorDespesa}>R$ {totalDespesas.toFixed(2)}</Text>
      </View>
      <View style={[styles.card, styles.cardSaldo]}>
        <Text style={styles.label}>Saldo Atual:</Text>
        <Text style={[styles.valorSaldo, { color: saldo >= 0 ? '#007b55' : '#d32f2f' }]}>R$ {saldo.toFixed(2)}</Text>
      </View>

      {/* Gráfico de Pizza: Receitas vs Despesas */}
      {totalReceitas + totalDespesas > 0 && (
        <View style={styles.graficoContainer}>
          <Text style={styles.graficoTitle}>Distribuição Financeira</Text>
          <PieChart
            data={pieDataFinanceiro}
            width={screenWidth - 60}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      )}
      
      {/* Estatísticas de Pagamento */}
      <Text style={[styles.title, { marginTop: 20, fontSize: 20 }]}>Status de Pagamento</Text>
      
      <View style={[styles.card, styles.cardPago]}>
        <Text style={styles.label}>Lançamentos Pagos:</Text>
        <Text style={styles.valorPago}>{lancamentosPagos} de {totalLancamentos} ({percentualPago}%)</Text>
        <Text style={styles.valorSecundario}>Valor: R$ {valorPago.toFixed(2)}</Text>
      </View>
      
      <View style={[styles.card, styles.cardNaoPago]}>
        <Text style={styles.label}>Lançamentos Pendentes:</Text>
        <Text style={styles.valorNaoPago}>{lancamentosNaoPagos} lançamentos</Text>
        <Text style={styles.valorSecundario}>Valor: R$ {valorNaoPago.toFixed(2)}</Text>
      </View>

      {/* Gráfico de Pizza: Pagos vs Pendentes */}
      {totalLancamentos > 0 && (
        <View style={styles.graficoContainer}>
          <Text style={styles.graficoTitle}>Status de Pagamentos</Text>
          <PieChart
            data={pieDataPagamentos}
            width={screenWidth - 60}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      )}

      {/* Gráfico de Pizza: Despesas por Segmento */}
      {pieDataSegmentos.length > 0 && (
        <View style={[styles.graficoContainer, { marginBottom: 30 }]}>
          <Text style={styles.graficoTitle}>Despesas por Segmento</Text>
          <PieChart
            data={pieDataSegmentos}
            width={screenWidth - 60}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </View>
      )}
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
  scrollView: {
    flex: 1,
    backgroundColor: pastel.cinza,
  },
  scrollContent: {
    alignItems: 'center',
    padding: 16,
    paddingTop: 32,
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: pastel.cinza,
    padding: 16,
    paddingTop: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 28,
    color: pastel.azulEscuro,
  },
  card: {
    width: '100%',
    maxWidth: 350,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: pastel.cinzaBorda,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  cardReceita: {
    borderColor: pastel.verde,
  },
  cardDespesa: {
    borderColor: pastel.rosa,
  },
  cardSaldo: {
    borderColor: pastel.azul,
  },
  label: {
    fontSize: 17,
    color: pastel.azulEscuro,
    marginBottom: 4,
    fontWeight: 'bold',
  },
  valorReceita: {
    fontSize: 22,
    color: pastel.verde,
    fontWeight: 'bold',
  },
  valorDespesa: {
    fontSize: 22,
    color: pastel.rosa,
    fontWeight: 'bold',
  },
  valorSaldo: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  cardPago: {
    backgroundColor: pastel.verde,
  },
  cardNaoPago: {
    backgroundColor: pastel.rosa,
  },
  valorPago: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  valorNaoPago: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  valorSecundario: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
  },
  graficoContainer: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  graficoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  barraContainer: {
    width: '100%',
    height: 40,
    backgroundColor: pastel.rosa,
    borderRadius: 10,
    overflow: 'hidden',
  },
  barraPago: {
    height: '100%',
    backgroundColor: pastel.verde,
    borderRadius: 10,
  },
  legendaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  legendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendaCor: {
    width: 20,
    height: 20,
    borderRadius: 5,
    marginRight: 8,
  },
  legendaTexto: {
    fontSize: 14,
    color: '#555',
  },
});
