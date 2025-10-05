import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import * as Database from '../../services/database';

type ItemCompra = {
  id?: number;
  nome: string;
  quantidade: string;
  categoria: string;
  comprado: boolean;
};

export default function ComprasScreen() {
  const [nomeItem, setNomeItem] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [categoria, setCategoria] = useState('');
  const [itens, setItens] = useState<ItemCompra[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    inicializarDatabase();
  }, []);

  const inicializarDatabase = async () => {
    try {
      await Database.initDatabase();
      await carregarItens();
    } catch (error) {
      console.error('Erro ao inicializar:', error);
      Alert.alert('Erro', 'Não foi possível inicializar o banco de dados');
    } finally {
      setCarregando(false);
    }
  };

  const carregarItens = async () => {
    try {
      const dados = await Database.obterTodosItensCompra();
      setItens(dados);
    } catch (error) {
      console.error('Erro ao carregar itens:', error);
    }
  };

  const adicionarItem = async () => {
    if (!nomeItem || !quantidade) {
      Alert.alert('Atenção', 'Preencha pelo menos o nome e quantidade do item!');
      return;
    }

    try {
      await Database.adicionarItemCompra({
        nome: nomeItem,
        quantidade,
        categoria: categoria || 'Geral',
        comprado: false,
      });
      
      await carregarItens();
      setNomeItem('');
      setQuantidade('');
      setCategoria('');
      Alert.alert('Sucesso', 'Item adicionado à lista!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível adicionar o item');
      console.error(error);
    }
  };

  const toggleComprado = async (id?: number) => {
    if (!id) return;
    
    try {
      const item = itens.find(i => i.id === id);
      if (item) {
        await Database.toggleItemComprado(id, !item.comprado);
        await carregarItens();
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o item');
      console.error(error);
    }
  };

  const excluirItem = (id?: number) => {
    if (!id) return;
    
    Alert.alert(
      'Confirmar exclusão',
      'Deseja remover este item da lista?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await Database.excluirItemCompra(id);
              await carregarItens();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o item');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const limparLista = () => {
    Alert.alert(
      'Limpar lista',
      'Deseja remover todos os itens da lista?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            try {
              await Database.limparTodosItensCompra();
              await carregarItens();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível limpar a lista');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const agruparPorCategoria = () => {
    const categorias: { [key: string]: ItemCompra[] } = {};
    itens.forEach(item => {
      if (!categorias[item.categoria]) {
        categorias[item.categoria] = [];
      }
      categorias[item.categoria].push(item);
    });
    return categorias;
  };

  const categoriasAgrupadas = agruparPorCategoria();

  if (carregando) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={{ marginTop: 16, color: '#4A90E2' }}>Carregando...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Lista de Compras</Text>

        {/* Formulário de Adição */}
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nome do item (ex: Farinha)"
            placeholderTextColor="#b0b0b0"
            value={nomeItem}
            onChangeText={setNomeItem}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 1, marginRight: 8 }]}
              placeholder="Quantidade"
              placeholderTextColor="#b0b0b0"
              value={quantidade}
              onChangeText={setQuantidade}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Categoria"
              placeholderTextColor="#b0b0b0"
              value={categoria}
              onChangeText={setCategoria}
            />
          </View>
          <TouchableOpacity style={styles.btnAdicionar} onPress={adicionarItem}>
            <Text style={styles.btnAdicionarText}>+ Adicionar Item</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de Compras */}
        <View style={styles.listaContainer}>
          <View style={styles.headerLista}>
            <Text style={styles.headerText}>
              {itens.length} {itens.length === 1 ? 'item' : 'itens'}
            </Text>
            {itens.length > 0 && (
              <TouchableOpacity onPress={limparLista}>
                <Text style={styles.btnLimpar}>Limpar Lista</Text>
              </TouchableOpacity>
            )}
          </View>

          <FlatList
            data={Object.keys(categoriasAgrupadas)}
            keyExtractor={categoria => categoria}
            style={{ flex: 1 }}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Nenhum item na lista ainda</Text>
            }
            renderItem={({ item: categoria }) => (
              <View style={styles.categoriaContainer}>
                <Text style={styles.categoriaTitle}>{categoria}</Text>
                {categoriasAgrupadas[categoria].map(item => (
                  <View 
                    key={item.id} 
                    style={[
                      styles.itemCard, 
                      item.comprado && styles.itemComprado
                    ]}
                  >
                    <TouchableOpacity 
                      style={styles.itemContent}
                      onPress={() => toggleComprado(item.id)}
                    >
                      <View style={styles.checkbox}>
                        {item.comprado && <Text style={styles.checkmark}>✓</Text>}
                      </View>
                      <View style={styles.itemInfo}>
                        <Text 
                          style={[
                            styles.itemNome, 
                            item.comprado && styles.itemNomeComprado
                          ]}
                        >
                          {item.nome}
                        </Text>
                        <Text style={styles.itemQuantidade}>
                          Quantidade: {item.quantidade}
                        </Text>
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.btnExcluirItem}
                      onPress={() => excluirItem(item.id)}
                    >
                      <Text style={styles.btnExcluirText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          />
        </View>
      </View>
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
  container: {
    flex: 1,
    backgroundColor: pastel.cinza,
    padding: 16,
    paddingTop: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: pastel.azulEscuro,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: pastel.cinzaBorda,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#222',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnAdicionar: {
    backgroundColor: pastel.verde,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  btnAdicionarText: {
    color: pastel.azulEscuro,
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  listaContainer: {
    flex: 1,
  },
  headerLista: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
  },
  btnLimpar: {
    color: '#d32f2f',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    fontSize: 16,
    marginTop: 40,
  },
  categoriaContainer: {
    marginBottom: 20,
  },
  categoriaTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: pastel.azulEscuro,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: pastel.verde,
  },
  itemComprado: {
    backgroundColor: '#f9fafb',
    borderLeftColor: pastel.cinzaBorda,
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: pastel.verde,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkmark: {
    color: pastel.verde,
    fontSize: 18,
    fontWeight: 'bold',
  },
  itemInfo: {
    flex: 1,
  },
  itemNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemNomeComprado: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  itemQuantidade: {
    fontSize: 13,
    color: '#6B7280',
  },
  btnExcluirItem: {
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 40,
    minHeight: 40,
  },
  btnExcluirText: {
    fontSize: 18,
  },
});
