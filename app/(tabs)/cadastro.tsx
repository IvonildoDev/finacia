

import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useLancamentos } from '../../components/LancamentosContext';

function getHoje() {
  const d = new Date();
  return d.toLocaleDateString('pt-BR');
}

export default function CadastroScreen() {
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState('');
  const [tipo, setTipo] = useState<'receita' | 'despesa'>('despesa');
  const [segmento, setSegmento] = useState('');
  const { adicionarLancamento } = useLancamentos();

  const handleSalvar = () => {
    if (!descricao || !valor || !data || !segmento) {
      Alert.alert('Preencha todos os campos!');
      return;
    }
    adicionarLancamento({
      descricao,
      valor: parseFloat(valor.replace(',', '.')),
      data,
      tipo,
      segmento,
    });
    Alert.alert('Lançamento salvo!');
    setDescricao('');
    setValor('');
    setData('');
    setTipo('despesa');
    setSegmento('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cadastro de Valores</Text>
      <TextInput
        style={styles.input}
        placeholder="Descrição"
        placeholderTextColor="#b0b0b0"
        value={descricao}
        onChangeText={setDescricao}
      />
      <TextInput
        style={styles.input}
        placeholder="Segmento (ex: Cartão, Energia, Carro)"
        placeholderTextColor="#b0b0b0"
        value={segmento}
        onChangeText={setSegmento}
      />
      <TextInput
        style={styles.input}
        placeholder="Valor (R$)"
        placeholderTextColor="#b0b0b0"
        value={valor}
        onChangeText={setValor}
        keyboardType="numeric"
      />
      <View style={styles.dataRow}>
        <TextInput
          style={[styles.input, { flex: 1, marginBottom: 0, marginRight: 8 }]}
          placeholder="Data de vencimento (DD/MM/AAAA)"
          placeholderTextColor="#b0b0b0"
          value={data}
          onChangeText={setData}
        />
        <TouchableOpacity style={styles.btnHoje} onPress={() => setData(getHoje())}>
          <Text style={styles.btnHojeText}>Hoje</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tipoContainer}>
        <TouchableOpacity
          style={[styles.tipoButton, tipo === 'despesa' && styles.tipoButtonAtivo]}
          onPress={() => setTipo('despesa')}
        >
          <Text style={tipo === 'despesa' ? styles.tipoTextAtivo : styles.tipoText}>Despesa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tipoButton, tipo === 'receita' && styles.tipoButtonAtivo]}
          onPress={() => setTipo('receita')}
        >
          <Text style={tipo === 'receita' ? styles.tipoTextAtivo : styles.tipoText}>Receita</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.btnSalvar} onPress={handleSalvar}>
        <Text style={styles.btnSalvarText}>Salvar</Text>
      </TouchableOpacity>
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
    justifyContent: 'center',
    backgroundColor: pastel.cinza,
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 24,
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
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    width: '100%',
    maxWidth: 350,
  },
  btnHoje: {
    backgroundColor: pastel.azul,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
  },
  btnHojeText: {
    color: pastel.azulEscuro,
    fontWeight: 'bold',
    fontSize: 15,
  },
  tipoContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    width: '100%',
    maxWidth: 350,
  },
  tipoButton: {
    flex: 1,
    padding: 14,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: pastel.cinzaBorda,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: pastel.lilas,
    elevation: 1,
  },
  tipoButtonAtivo: {
    backgroundColor: pastel.azulEscuro,
    borderColor: pastel.azulEscuro,
  },
  tipoText: {
    color: '#444',
    fontWeight: 'bold',
    fontSize: 16,
  },
  tipoTextAtivo: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  btnSalvar: {
    backgroundColor: pastel.verde,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  btnSalvarText: {
    color: pastel.azulEscuro,
    fontWeight: 'bold',
    fontSize: 18,
    letterSpacing: 1,
  },
});
