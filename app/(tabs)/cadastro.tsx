

import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
  const [pago, setPago] = useState(false);
  const { adicionarLancamento, atualizarLancamento, lancamentoEditando, setLancamentoEditando } = useLancamentos();

  // Preencher os campos quando estiver editando
  useEffect(() => {
    if (lancamentoEditando) {
      setDescricao(lancamentoEditando.descricao);
      setValor(lancamentoEditando.valor.toString());
      setData(lancamentoEditando.data);
      setTipo(lancamentoEditando.tipo);
      setSegmento(lancamentoEditando.segmento);
      setPago(lancamentoEditando.pago);
    }
  }, [lancamentoEditando]);

  const handleSalvar = async () => {
    if (!descricao || !valor || !data || !segmento) {
      Alert.alert('Preencha todos os campos!');
      return;
    }
    try {
      const valorNumerico = parseFloat(valor.replace(',', '.'));
      
      if (lancamentoEditando) {
        // Atualizar lançamento existente
        await atualizarLancamento({
          id: lancamentoEditando.id,
          descricao,
          valor: valorNumerico,
          data,
          tipo,
          segmento,
          pago,
        });
        Alert.alert('Lançamento atualizado!');
        setLancamentoEditando(null);
      } else {
        // Adicionar novo lançamento
        await adicionarLancamento({
          descricao,
          valor: valorNumerico,
          data,
          tipo,
          segmento,
          pago,
        });
        Alert.alert('Lançamento salvo!');
      }
      
      // Limpar os campos
      setDescricao('');
      setValor('');
      setData('');
      setTipo('despesa');
      setSegmento('');
      setPago(false);
    } catch (error) {
      Alert.alert('Erro ao salvar lançamento!');
      console.error(error);
    }
  };

  const handleCancelar = () => {
    setLancamentoEditando(null);
    setDescricao('');
    setValor('');
    setData('');
    setTipo('despesa');
    setSegmento('');
    setPago(false);
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <Text style={styles.title}>{lancamentoEditando ? 'Editar Lançamento' : 'Cadastro de Valores'}</Text>
          {lancamentoEditando && (
            <TouchableOpacity style={styles.btnCancelar} onPress={handleCancelar}>
              <Text style={styles.btnCancelarText}>Cancelar Edição</Text>
            </TouchableOpacity>
          )}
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
          onChangeText={(text) => {
            // Remove tudo que não é número
            const apenasNumeros = text.replace(/\D/g, '');
            
            // Formata com as barras
            let dataFormatada = apenasNumeros;
            if (apenasNumeros.length >= 2) {
              dataFormatada = apenasNumeros.substring(0, 2) + '/' + apenasNumeros.substring(2);
            }
            if (apenasNumeros.length >= 4) {
              dataFormatada = apenasNumeros.substring(0, 2) + '/' + apenasNumeros.substring(2, 4) + '/' + apenasNumeros.substring(4, 8);
            }
            
            setData(dataFormatada);
          }}
          keyboardType="numeric"
          maxLength={10}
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
            <Text style={styles.btnSalvarText}>{lancamentoEditando ? 'Atualizar' : 'Salvar'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pastel.cinza,
    padding: 16,
    paddingTop: 32,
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
  btnCancelar: {
    backgroundColor: pastel.rosa,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    alignSelf: 'center',
    elevation: 1,
  },
  btnCancelarText: {
    color: '#d32f2f',
    fontWeight: 'bold',
    fontSize: 14,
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
