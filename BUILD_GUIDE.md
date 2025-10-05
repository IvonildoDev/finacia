# 📱 Guia para Gerar APK - Finance App (Expo SDK 54)

## 📊 Estrutura do Banco de Dados

### **Banco: `finance.db` (SQLite)**

#### Tabela: `lancamentos`

- **id** (INTEGER PRIMARY KEY AUTOINCREMENT)
- **tipo** (TEXT) - 'receita' ou 'despesa'
- **descricao** (TEXT) - Descrição do lançamento
- **valor** (REAL) - Valor monetário
- **data** (TEXT) - Data do lançamento
- **segmento** (TEXT) - Categoria/segmento (ex: Cartão, Energia, Carro)

#### Tabela: `itens_compra`

- **id** (INTEGER PRIMARY KEY AUTOINCREMENT)
- **nome** (TEXT) - Nome do item
- **quantidade** (TEXT) - Quantidade a comprar
- **categoria** (TEXT) - Categoria do item (ex: Supermercado, Farmácia)
- **comprado** (INTEGER) - Status (0 = não comprado, 1 = comprado)

**✅ Todos os dados são persistidos no dispositivo usando SQLite!**

---

## 🚀 Como Gerar o APK

### **Opção 1: Build Local com EAS Build (Recomendado)**

#### 1. Instalar o EAS CLI

```bash
npm install -g eas-cli
```

#### 2. Fazer login no Expo

```bash
eas login
```

#### 3. Configurar o projeto

```bash
eas build:configure
```

#### 4. Gerar APK para Android

```bash
eas build -p android --profile preview
```

**Observações:**

- O APK será gerado na nuvem da Expo
- Você receberá um link para download quando concluir
- O arquivo será um APK instalável

---

### **Opção 2: Build Local (Mais Complexo)**

#### 1. Pré-requisitos

- Android Studio instalado
- Java JDK 17
- Android SDK configurado

#### 2. Adicionar suporte para build local

```bash
npx expo prebuild
```

#### 3. Gerar APK

```bash
cd android
./gradlew assembleRelease
```

O APK estará em: `android/app/build/outputs/apk/release/app-release.apk`

---

### **Opção 3: Expo Go (Apenas para Desenvolvimento)**

Para testar sem gerar APK:

```bash
npx expo start
```

Depois escaneie o QR code com o app Expo Go no celular.

**⚠️ Limitação:** Expo Go não suporta algumas funcionalidades nativas como SQLite em produção.

---

## 📋 Arquivo eas.json (Configuração)

Crie o arquivo `eas.json` na raiz do projeto:

```json
{
  "cli": {
    "version": ">= 5.2.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

---

## 🔑 Configurações Importantes no app.json

Verifique se o `app.json` tem:

```json
{
  "expo": {
    "name": "Finance",
    "slug": "finance",
    "version": "1.0.0",
    "android": {
      "package": "com.yourname.finance",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    },
    "plugins": ["expo-sqlite"]
  }
}
```

---

## 📦 Tamanho Estimado do APK

- **APK final:** ~30-50 MB
- **AAB (Play Store):** ~20-35 MB

---

## ✅ Checklist Antes do Build

- [ ] Todas as dependências instaladas (`npm install`)
- [ ] App testado no Expo Go
- [ ] Banco de dados SQLite funcionando
- [ ] Ícone e splash screen configurados
- [ ] Package name único no `app.json`
- [ ] Versão incrementada

---

## 🎯 Comandos Rápidos

```bash
# Testar localmente
npx expo start

# Gerar APK (Recomendado)
eas build -p android --profile preview

# Verificar status do build
eas build:list

# Download do APK
# Acesse o link fornecido após o build
```

---

## 📱 Instalação do APK

Após o download:

1. Transfira o APK para o celular
2. Habilite "Instalar apps de fontes desconhecidas" nas configurações
3. Abra o arquivo APK e instale
4. Pronto! O app está instalado com banco de dados SQLite funcionando

---

## 🔧 Troubleshooting

### Erro: "Missing expo-sqlite plugin"

```bash
npx expo install expo-sqlite
```

### Erro: "EAS CLI not found"

```bash
npm install -g eas-cli
```

### Erro de permissão no Android

Adicione ao `app.json`:

```json
"android": {
  "permissions": [
    "READ_EXTERNAL_STORAGE",
    "WRITE_EXTERNAL_STORAGE"
  ]
}
```

---

## 📞 Suporte

- Documentação Expo: https://docs.expo.dev/
- EAS Build: https://docs.expo.dev/build/introduction/
- Expo Forums: https://forums.expo.dev/
