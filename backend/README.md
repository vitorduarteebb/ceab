# CEAB Admin Panel - Backend API

Backend do painel administrativo CEAB com áreas de Marketing e Financeiro, integração com APIs de redes sociais e automação de IA.

## 🚀 Tecnologias

- **Node.js** com TypeScript
- **Express.js** para API REST
- **PostgreSQL** como banco de dados
- **JWT** para autenticação
- **OpenAI API** para geração de conteúdo
- **Facebook/Instagram Graph API** para redes sociais
- **bcryptjs** para hash de senhas
- **Winston** para logging

## 📋 Pré-requisitos

- Node.js 18+
- PostgreSQL 12+
- Conta OpenAI (para geração de conteúdo)
- Conta Facebook Developer (para APIs de redes sociais)

## 🔧 Instalação

1. **Instalar dependências:**
```bash
npm install
```

2. **Configurar variáveis de ambiente:**
Copie o arquivo `.env.example` para `.env` e configure:
```env
# Configurações do Servidor
PORT=5000
NODE_ENV=development

# Configurações do Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ceab_admin
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui

# JWT Secret
JWT_SECRET=seu_jwt_secret_super_seguro_aqui
JWT_EXPIRES_IN=24h

# APIs de Redes Sociais
FACEBOOK_APP_ID=seu_facebook_app_id
FACEBOOK_APP_SECRET=seu_facebook_app_secret
FACEBOOK_ACCESS_TOKEN=seu_facebook_access_token

INSTAGRAM_BUSINESS_ACCOUNT_ID=seu_instagram_business_account_id
INSTAGRAM_ACCESS_TOKEN=seu_instagram_access_token

# API de IA (OpenAI/DALL-E)
OPENAI_API_KEY=sua_openai_api_key
```

3. **Configurar banco de dados:**
```bash
npm run setup-db
```

4. **Iniciar servidor:**
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## 👤 Usuário Padrão

Após configurar o banco, um usuário administrador será criado automaticamente:
- **Email:** admin@ceab.com
- **Senha:** admin123

## 📚 Documentação da API

### Base URL
```
http://localhost:5000/api
```

### Autenticação

Todas as rotas protegidas requerem o header:
```
Authorization: Bearer <token>
```

### 1. Autenticação (`/auth`)

#### POST `/auth/login`
Login de usuário.
```json
{
  "email": "admin@ceab.com",
  "password": "admin123"
}
```

**Resposta:**
```json
{
  "token": "jwt_token_aqui",
  "user": {
    "id": 1,
    "name": "Administrador",
    "email": "admin@ceab.com",
    "role": "admin"
  }
}
```

#### GET `/auth/profile`
Obter perfil do usuário logado.

#### POST `/auth/change-password`
Alterar senha.
```json
{
  "currentPassword": "senha_atual",
  "newPassword": "nova_senha"
}
```

#### POST `/auth/register` (Apenas Admin)
Criar novo usuário.
```json
{
  "name": "João Silva",
  "email": "joao@ceab.com",
  "password": "senha123",
  "role": "marketing"
}
```

### 2. Marketing (`/marketing`)

#### POST `/marketing/posts`
Criar novo post.
```json
{
  "title": "Novo Produto",
  "description": "Descrição do produto",
  "caption": "Legenda personalizada",
  "hashtags": ["produto", "novidade"],
  "scheduled_date": "2024-01-15T10:00:00Z",
  "platforms": ["facebook", "instagram"]
}
```

#### POST `/marketing/generate-ai-content`
Gerar conteúdo com IA.
```json
{
  "title": "Novo Produto",
  "description": "Descrição do produto"
}
```

**Resposta:**
```json
{
  "content": {
    "image_url": "https://...",
    "caption": "Legenda gerada pela IA",
    "hashtags": ["#produto", "#novidade"]
  }
}
```

#### GET `/marketing/posts`
Listar posts com paginação.
```
?page=1&limit=10&status=draft
```

#### GET `/marketing/posts/:postId`
Obter post específico.

#### PUT `/marketing/posts/:postId`
Atualizar post.

#### DELETE `/marketing/posts/:postId`
Excluir post.

#### POST `/marketing/posts/:postId/publish`
Publicar post nas redes sociais.

#### GET `/marketing/social-media-stats`
Obter estatísticas das redes sociais.

### 3. Financeiro (`/finance`)

#### POST `/finance/revenues`
Criar receita.
```json
{
  "description": "Venda de produto",
  "amount": 1500.00,
  "category": "Vendas",
  "date": "2024-01-15"
}
```

#### POST `/finance/expenses`
Criar despesa.
```json
{
  "description": "Compra de material",
  "amount": 500.00,
  "category": "Materiais",
  "date": "2024-01-15"
}
```

#### GET `/finance/revenues`
Listar receitas.
```
?page=1&limit=10&startDate=2024-01-01&endDate=2024-01-31&category=Vendas
```

#### GET `/finance/expenses`
Listar despesas.

#### GET `/finance/summary`
Resumo financeiro.
```
?startDate=2024-01-01&endDate=2024-01-31
```

**Resposta:**
```json
{
  "total_revenue": 5000.00,
  "total_expenses": 2000.00,
  "balance": 3000.00
}
```

#### PUT `/finance/revenues/:revenueId`
Atualizar receita.

#### PUT `/finance/expenses/:expenseId`
Atualizar despesa.

#### DELETE `/finance/revenues/:revenueId`
Excluir receita.

#### DELETE `/finance/expenses/:expenseId`
Excluir despesa.

### 4. Usuários (`/users`) - Apenas Admin

#### GET `/users`
Listar usuários.
```
?page=1&limit=10&role=marketing&isActive=true
```

#### GET `/users/:userId`
Obter usuário específico.

#### POST `/users`
Criar usuário.

#### PUT `/users/:userId`
Atualizar usuário.

#### DELETE `/users/:userId`
Excluir usuário.

#### PATCH `/users/:userId/toggle-status`
Ativar/desativar usuário.

### 5. Auditoria (`/audit`) - Apenas Admin

#### GET `/audit`
Listar logs de auditoria.
```
?page=1&limit=50&userId=1&action=LOGIN&tableName=users&startDate=2024-01-01&endDate=2024-01-31
```

## 🔐 Sistema de Permissões

### Roles (Papéis)

1. **admin**: Acesso total ao sistema
2. **marketing**: Acesso apenas à área de marketing
3. **finance**: Acesso apenas à área financeira

### Regras de Acesso

- **Marketing**: Pode criar, editar e publicar posts. Não pode acessar finanças.
- **Finance**: Pode gerenciar receitas e despesas. Não pode acessar marketing.
- **Admin**: Acesso total, incluindo gestão de usuários e auditoria.

## 🚨 Tratamento de Erros

A API retorna códigos de status HTTP apropriados:

- `200`: Sucesso
- `201`: Criado com sucesso
- `400`: Erro de validação
- `401`: Não autenticado
- `403`: Acesso negado
- `404`: Recurso não encontrado
- `500`: Erro interno do servidor

**Exemplo de erro:**
```json
{
  "error": "Descrição do erro",
  "message": "Detalhes adicionais (apenas em desenvolvimento)"
}
```

## 📊 Logs de Auditoria

Todas as ações importantes são registradas automaticamente:
- Login/logout
- Criação, edição e exclusão de registros
- Alterações de permissões
- Publicações em redes sociais

## 🔄 Health Check

```
GET /health
```

**Resposta:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:00:00.000Z",
  "environment": "development"
}
```

## 🛠️ Scripts Disponíveis

```bash
npm run dev          # Iniciar em modo desenvolvimento
npm run build        # Compilar TypeScript
npm run start        # Iniciar em produção
npm run setup-db     # Configurar banco de dados
```

## 📝 Notas Importantes

1. **Segurança**: Todas as senhas são hasheadas com bcrypt
2. **Rate Limiting**: Máximo 100 requisições por IP a cada 15 minutos
3. **CORS**: Configurado para desenvolvimento e produção
4. **Logs**: Todas as ações são auditadas automaticamente
5. **Validação**: Dados são validados antes de serem processados

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request 