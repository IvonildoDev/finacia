import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { VictoryPie } from 'victory-native';
import { useLancamentos } from '../../components/LancamentosContext';


export default function RelatorioScreen() {
  const { lancamentos } = useLancamentos();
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

  return (
    <FlatList
      data={lancamentosFiltrados}
      keyExtractor={item => item.id}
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
              <VictoryPie
                data={pieData}
                colorScale={[pastel.azul, pastel.rosa, pastel.lilas, pastel.verde, pastel.amarelo]}
                width={320}
                height={220}
                innerRadius={50}
                labelRadius={80}
                style={{
                  labels: { fontSize: 14, fill: '#444', fontWeight: 'bold' },
                }}
                padAngle={2}
              />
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
          <View style={[styles.item, { borderLeftColor: color, borderLeftWidth: 6 }]}>
            <Text style={styles.itemDesc}>{item.descricao}</Text>
            <Text style={[styles.itemValor, { color: item.tipo === 'despesa' ? '#d32f2f' : '#007b55' }]}>
              {item.tipo === 'despesa' ? '-' : '+'} R$ {item.valor.toFixed(2)}
            </Text>
            <Text style={styles.itemData}>Venc: {item.data}</Text>
            <Text style={styles.itemTipo}>{item.tipo === 'despesa' ? 'Despesa' : 'Receita'}</Text>
            <Text style={styles.itemSegmento}>{item.segmento}</Text>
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
});
