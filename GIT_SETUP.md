# 🚀 Instruções para Subir o Projeto no Git

## 📋 Pré-requisitos

### 1. Instalar o Git

**Windows:**
1. Baixe o Git em: https://git-scm.com/download/win
2. Execute o instalador e siga as instruções
3. Reinicie o terminal/PowerShell após a instalação

**macOS:**
```bash
# Com Homebrew
brew install git

# Ou baixe em: https://git-scm.com/download/mac
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install git
```

### 2. Configurar o Git (Primeira vez)

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```

## 🚀 Comandos para Subir o Projeto

Após instalar o Git, execute os seguintes comandos no terminal:

```bash
# 1. Inicializar o repositório Git
git init

# 2. Adicionar todos os arquivos
git add .

# 3. Fazer o primeiro commit
git commit -m "first commit"

# 4. Renomear a branch principal para 'main'
git branch -M main

# 5. Adicionar o repositório remoto
git remote add origin git@github.com:vitorduarteebb/ceab.git

# 6. Fazer push para o GitHub
git push -u origin main
```

## 🔑 Configuração SSH (Recomendado)

Para usar SSH em vez de HTTPS:

### 1. Gerar chave SSH
```bash
ssh-keygen -t ed25519 -C "seu-email@exemplo.com"
```

### 2. Adicionar chave ao SSH Agent
```bash
# Iniciar o SSH Agent
eval "$(ssh-agent -s)"

# Adicionar a chave
ssh-add ~/.ssh/id_ed25519
```

### 3. Adicionar chave pública ao GitHub
1. Copie o conteúdo do arquivo: `~/.ssh/id_ed25519.pub`
2. Vá para GitHub → Settings → SSH and GPG keys
3. Clique em "New SSH key"
4. Cole a chave pública

## 🔄 Alternativa com HTTPS

Se preferir usar HTTPS em vez de SSH:

```bash
# Use esta URL em vez da SSH
git remote add origin https://github.com/vitorduarteebb/ceab.git
```

## 📁 Estrutura do Projeto

O projeto já está organizado com:

- ✅ `README.md` - Documentação completa
- ✅ `.gitignore` - Arquivos ignorados pelo Git
- ✅ `package.json` - Configuração do projeto
- ✅ `backend/` - API Node.js/Express
- ✅ `frontend/` - Aplicação React
- ✅ `docker-compose.yml` - Configuração Docker
- ✅ `nginx.conf` - Configuração Nginx

## 🎯 Próximos Passos

Após subir o projeto:

1. **Configure as variáveis de ambiente**:
   ```bash
   cd backend
   cp .env.example .env
   # Edite o arquivo .env com suas configurações
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Execute o projeto**:
   ```bash
   npm run dev
   ```

## 🔗 Links Úteis

- **GitHub**: https://github.com/vitorduarteebb/ceab
- **Documentação Git**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com/

## 🆘 Problemas Comuns

### Erro: "git não é reconhecido"
- Reinicie o terminal após instalar o Git
- Verifique se o Git foi adicionado ao PATH

### Erro: "Permission denied"
- Configure as chaves SSH corretamente
- Ou use HTTPS em vez de SSH

### Erro: "Repository not found"
- Verifique se o repositório existe no GitHub
- Confirme se você tem permissão de escrita

---

**🎉 Pronto! Seu projeto CEAB estará no GitHub!** 