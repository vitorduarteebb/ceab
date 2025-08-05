# CEAB Admin Panel

Sistema de administração completo para gerenciamento de marketing, finanças, usuários e configurações de rede social.

## 🚀 Funcionalidades

- **Dashboard**: Visão geral do sistema com métricas e estatísticas
- **Marketing**: Geração de conteúdo com IA (ChatGPT) e gestão de campanhas
- **Finanças**: Controle financeiro e relatórios
- **Usuários**: Gestão de usuários e permissões
- **Configurações**: Integração com APIs e redes sociais

## 🛠️ Tecnologias

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- React Router v6
- React Query
- React Hook Form
- Lucide React (ícones)
- React Hot Toast (notificações)

### Backend
- Node.js
- Express.js
- TypeScript
- SQLite (banco de dados)
- JWT (autenticação)
- bcrypt (criptografia)
- OpenAI API (integração)

## 📦 Instalação

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### 1. Clone o repositório
```bash
git clone https://github.com/vitorduarteebb/ceab.git
cd ceab
```

### 2. Instale as dependências
```bash
# Instalar dependências do projeto principal
npm install

# Instalar dependências do backend
cd backend
npm install

# Instalar dependências do frontend
cd ../frontend
npm install
```

### 3. Configure as variáveis de ambiente
```bash
# No diretório backend, copie o arquivo de exemplo
cp .env.example .env

# Edite o arquivo .env com suas configurações
```

### 4. Configure o banco de dados
O sistema usa SQLite por padrão. O banco será criado automaticamente em `backend/ceab_admin.db`.

### 5. Execute o projeto
```bash
# No diretório raiz
npm run dev
```

O sistema estará disponível em:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

## 🔐 Credenciais Padrão

- **Email**: admin@ceab.com
- **Senha**: admin123

## 🔧 Configurações

### Variáveis de Ambiente (.env)

```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
FRONTEND_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=your_openai_api_key_here

# Facebook OAuth
FACEBOOK_APP_ID=your_facebook_app_id_here
FACEBOOK_APP_SECRET=your_facebook_app_secret_here
FACEBOOK_REDIRECT_URI=http://localhost:3000/oauth/facebook/callback

# Instagram OAuth
INSTAGRAM_REDIRECT_URI=http://localhost:3000/oauth/instagram/callback
```

## 📱 Funcionalidades Principais

### Marketing
- Geração de conteúdo com IA
- Gestão de campanhas
- Agendamento de posts

### Redes Sociais
- Integração OAuth com Facebook
- Integração OAuth com Instagram
- Publicação automática de conteúdo

### Finanças
- Controle de receitas e despesas
- Relatórios financeiros
- Dashboard de métricas

### Usuários
- Gestão de usuários
- Controle de permissões
- Logs de atividades

## 🔒 Segurança

- Autenticação JWT
- Criptografia de senhas com bcrypt
- Criptografia de chaves de API
- Validação de entrada
- CORS configurado

## 📊 Estrutura do Projeto

```
ceab/
├── backend/                 # API Backend
│   ├── src/
│   │   ├── controllers/     # Controladores
│   │   ├── routes/          # Rotas da API
│   │   ├── middleware/      # Middlewares
│   │   ├── database/        # Configuração do banco
│   │   └── services/        # Serviços
│   └── package.json
├── frontend/                # Aplicação React
│   ├── src/
│   │   ├── components/      # Componentes React
│   │   ├── pages/           # Páginas
│   │   ├── services/        # Serviços de API
│   │   ├── contexts/        # Contextos React
│   │   └── types/           # Tipos TypeScript
│   └── package.json
└── package.json
```

## 🚀 Deploy

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
# Build do frontend
cd frontend
npm run build

# Start do backend
cd ../backend
npm start
```

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👥 Autores

- **Vitor Duarte** - *Desenvolvimento inicial* - [vitorduarteebb](https://github.com/vitorduarteebb)

## 🙏 Agradecimentos

- OpenAI pela API de IA
- Facebook Developer Platform
- Instagram Basic Display API
- Comunidade React e Node.js 