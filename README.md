# SOS Connect - Sistema de Gestão de Enchentes

## 📋 Visão Geral

O **SOS Connect** é uma aplicação web para gerenciamento de doações e solicitações de ajuda durante enchentes e desastres naturais. O sistema permite que voluntários e afetados por enchentes se conectem para oferecer e solicitar ajuda humanitária.

## 🚀 Funcionalidades

### Autenticação

- Login de usuários
- Registro de novos voluntários
- Proteção de rotas autenticadas

### Dashboard

- Visão geral das estatísticas
- Gráficos de doações e solicitações

### Doações

- Criar novas doações
- Listar todas as doações
- Editar doações existentes

### Solicitações

- Criar solicitações de ajuda
- Listar todas as solicitações
- Editar solicitações existentes

### Mapa

- Visualização geográfica dos pontos de ajuda
- Interface interativa com Leaflet

## 🛠️ Tecnologias

- **Frontend:** React 19 + Vite
- **Estilização:** Tailwind CSS
- **Roteamento:** React Router DOM
- **HTTP Client:** Axios
- **Mapas:** Leaflet + React Leaflet
- **Gráficos:** Recharts
- **Animações:** Motion

## 📁 Estrutura do Projeto

```
src/
├── components/
│   ├── auth/           # Páginas de autenticação
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── ProtectedRoute.jsx
│   ├── dashboard/      # Páginas do dashboard
│   │   ├── DashboardPage.jsx
│   │   ├── DonationsPage.jsx
│   │   ├── RequestsPage.jsx
│   │   ├── MapPage.jsx
│   │   └── ...
│   └── ui/             # Componentes reutilizáveis
│       └── ConfirmationModal.jsx
├── services/
│   └── api.js          # Configuração da API
├── App.jsx             # Componente principal
├── main.jsx            # Ponto de entrada
└── index.css           # Estilos globais
```

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` com:

```env
GEMINI_API_KEY=sua_chave_aqui
```

### Instalação

```bash
npm install
```

### Executar em Desenvolvimento

```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:3000`

### Build para Produção

```bash
npm run build
```

## 🔗 API Backend

O frontend se conecta à API em:
`https://sos-enchente-api.onrender.com`

## 📱 Rotas

| Rota                  | Descrição             |
| --------------------- | --------------------- |
| `/`                   | Login                 |
| `/register`           | Registro              |
| `/dashboard`          | Painel principal      |
| `/donations`          | Lista de doações      |
| `/donations/create`   | Criar doação          |
| `/donations/edit/:id` | Editar doação         |
| `/requests`           | Lista de solicitações |
| `/requests/create`    | Criar solicitação     |
| `/requests/edit/:id`  | Editar solicitação    |
| `/map`                | Mapa de ajuda         |

## 📄 Licença

MIT
# SOS-CONNECT
