import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Lancamento, useLancamentos } from '../../components/LancamentosContext';


export default function RelatorioScreen() {
  const router = useRouter();
  const { lancamentos, carregando, excluirLancamento, setLancamentoEditando, togglePago } = useLancamentos();
  const [filtroSegmento, setFiltroSegmento] = useState('');
  const lancamentosFiltrados = filtroSegmento
    ? lancamentos.filter(l => l.segmento.toLowerCase().includes(filtroSegmento.toLowerCase()))
    : lancamentos;

  // Agrupar despesas por segmento para o gráfico
  const despesasPorSegmento = lancamentos
    .filter(l => l.tipo === 'despesa')
    .reduce((acc, l) => {
      acc[l.segmento] = (acc[l.segmento] || 0) + l.valor;
      return acc;
    }, {} as Record<string, number>);
  const pieData = Object.entries(despesasPorSegmento).map(([segmento, valor]) => ({ x: segmento, y: valor }));

  // Gerar PDF e compartilhar
  async function handleGerarPDF() {
    if (lancamentosFiltrados.length === 0) {
      Alert.alert('Nenhum lançamento para exportar.');
      return;
    }
    const html = `
      <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background: #A7C7E7; }
        </style>
      </head>
      <body>
        <h2>Relatório de Lançamentos</h2>
        <table>
          <tr>
            <th>Descrição</th>
            <th>Segmento</th>
            <th>Valor</th>
            <th>Data</th>
            <th>Tipo</th>
          </tr>
          ${lancamentosFiltrados.map(l => `
            <tr>
              <td>${l.descricao}</td>
              <td>${l.segmento}</td>
              <td>R$ ${l.valor.toFixed(2)}</td>
              <td>${l.data}</td>
              <td>${l.tipo === 'despesa' ? 'Despesa' : 'Receita'}</td>
            </tr>
          `).join('')}
        </table>
      </body>
      </html>
    `;
    try {
      const { uri } = await Print.printToFileAsync({ html });
      if (uri) {
        // Compartilhar o arquivo PDF gerado
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
      } else {
        Alert.alert('Erro ao gerar arquivo PDF.');
      }
    } catch (e) {
      Alert.alert('Erro ao gerar/compartilhar PDF', String(e));
    }
  }

  const handleExcluir = async (id?: number) => {
    if (!id) {
      Alert.alert('Erro', 'ID inválido');
      return;
    }
    Alert.alert(
      'Confirmar exclusão',
      'Deseja realmente excluir este lançamento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await excluirLancamento(id);
              Alert.alert('Sucesso', 'Lançamento excluído!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o lançamento');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const handleEditar = (lancamento: Lancamento) => {
    setLancamentoEditando(lancamento);
    router.push('/(tabs)/cadastro');
  };

  if (carregando) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={{ marginTop: 16, color: '#4A90E2' }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={lancamentosFiltrados}
      keyExtractor={item => item.id?.toString() || Math.random().toString()}
      style={{ width: '100%' }}
      contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }}
      ListHeaderComponent={
        <>
          <Text style={styles.title}>Relatório de Lançamentos</Text>
          <TextInput
            style={styles.input}
            placeholder="Filtrar por segmento (ex: Cartão, Energia, Carro)"
            value={filtroSegmento}
            onChangeText={setFiltroSegmento}
          />
          <TouchableOpacity style={styles.btnPDF} onPress={handleGerarPDF}>
            <Text style={styles.btnPDFText}>Gerar PDF</Text>
          </TouchableOpacity>
          {pieData.length > 0 && (
            <View style={styles.pieContainer}>
              <Text style={styles.pieTitle}>Gastos por Segmento</Text>
              {pieData.map((item, index) => (
                <View key={index} style={styles.pieItem}>
                  <View style={[styles.pieColorBox, { backgroundColor: getColorForSegment(item.x) }]} />
                  <Text style={styles.pieLabel}>{item.x}</Text>
                  <Text style={styles.pieValue}>R$ {item.y.toFixed(2)}</Text>
                </View>
              ))}
            </View>
          )}
          {lancamentosFiltrados.length === 0 && (
            <Text style={{ color: '#888', marginTop: 16 }}>Nenhum lançamento cadastrado.</Text>
          )}
        </>
      }
      renderItem={({ item }) => {
        const color = getColorForSegment(item.segmento);
        return (
          <View style={[
            styles.item, 
            { borderLeftColor: color, borderLeftWidth: 6 },
            item.pago && styles.itemPago
          ]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemDesc}>{item.descricao}</Text>
              <Text style={[styles.itemValor, { color: item.tipo === 'despesa' ? '#d32f2f' : '#007b55' }]}>
                {item.tipo === 'despesa' ? '-' : '+'} R$ {item.valor.toFixed(2)}
              </Text>
              <Text style={styles.itemData}>Venc: {item.data}</Text>
              <Text style={styles.itemTipo}>{item.tipo === 'despesa' ? 'Despesa' : 'Receita'}</Text>
              <Text style={styles.itemSegmento}>{item.segmento}</Text>
            </View>
            <View style={styles.botoesContainer}>
              <TouchableOpacity
                style={[styles.btnPago, item.pago && styles.btnPagoAtivo]}
                onPress={() => item.id && togglePago(item.id, !item.pago)}
              >
                <Ionicons 
                  name={item.pago ? "checkmark-circle" : "checkmark-circle-outline"} 
                  size={24} 
                  color={item.pago ? '#16a34a' : '#9ca3af'} 
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnEditar}
                onPress={() => handleEditar(item)}
              >
                <Text style={styles.btnEditarText}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnExcluir}
                onPress={() => handleExcluir(item.id)}
              >
                <Text style={styles.btnExcluirText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }}
    />
  );
}

function getColorForSegment(segmento: string) {
  const colors = [pastel.azul, pastel.lilas, pastel.verde, pastel.amarelo, pastel.rosa, '#FDE68A'];
  if (!segmento) return colors[0];
  let sum = 0;
  for (let i = 0; i < segmento.length; i++) sum += segmento.charCodeAt(i);
  return colors[sum % colors.length];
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
    marginBottom: 20,
    color: pastel.azulEscuro,
  },
  input: {
    width: '100%',
    maxWidth: 350,
    borderWidth: 1,
    borderColor: pastel.cinzaBorda,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#222',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  btnPDF: {
    backgroundColor: pastel.azul,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  btnPDFText: {
    color: pastel.azulEscuro,
    fontWeight: 'bold',
    fontSize: 17,
    letterSpacing: 1,
  },
  pieContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 18,
    marginTop: 8,
  },
  pieTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
    marginBottom: 8,
  },
  pieItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 350,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pieColorBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 12,
  },
  pieLabel: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
  },
  pieValue: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: 'bold',
  },
  item: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemPago: {
    backgroundColor: '#f0fdf4',
    opacity: 0.8,
  },
  itemDesc: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#1F2937',
  },
  itemValor: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 2,
    fontWeight: 'bold',
  },
  itemData: {
    fontSize: 14,
    color: '#555',
  },
  itemTipo: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: 'bold',
  },
  itemSegmento: {
    fontSize: 13,
    color: '#374151',
    marginTop: 2,
    fontWeight: 'bold',
  },
  botoesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnPago: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  btnPagoAtivo: {
    backgroundColor: '#dcfce7',
  },
  btnEditar: {
    backgroundColor: '#e0f2fe',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  btnEditarText: {
    fontSize: 20,
  },
  btnExcluir: {
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  btnExcluirText: {
    fontSize: 20,
  },
});
