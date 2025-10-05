
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLancamentos } from '../../components/LancamentosContext';

export default function EstatisticasScreen() {
  const { lancamentos } = useLancamentos();
  const totalReceitas = lancamentos.filter(l => l.tipo === 'receita').reduce((acc, l) => acc + l.valor, 0);
  const totalDespesas = lancamentos.filter(l => l.tipo === 'despesa').reduce((acc, l) => acc + l.valor, 0);
  const saldo = totalReceitas - totalDespesas;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Estatísticas de Gastos</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Total de Receitas:</Text>
        <Text style={styles.valorReceita}>R$ {totalReceitas.toFixed(2)}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Total de Despesas:</Text>
        <Text style={styles.valorDespesa}>R$ {totalDespesas.toFixed(2)}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Saldo Atual:</Text>
        <Text style={[styles.valorSaldo, { color: saldo >= 0 ? '#007b55' : '#d32f2f' }]}>R$ {saldo.toFixed(2)}</Text>
      </View>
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
    backgroundColor: pastel.lilas,
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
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
});
