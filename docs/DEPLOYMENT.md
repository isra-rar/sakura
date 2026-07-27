# 🚀 Deployment Guide

> Método Sakura
>
> Versão: 1.0
>
> Documento de configuração de ambiente e deploy.

---

# Objetivo

Definir o processo básico para executar e publicar o Método Sakura.

O foco inicial é possuir um ambiente simples, previsível e fácil de manter.

---

# Ambientes

O projeto possui três ambientes:

```
development

test

production
```

---

# Requisitos

Necessário:

- Node.js 22+
- Docker
- Docker Compose
- PostgreSQL

---

# Variáveis de Ambiente

O projeto utiliza:

```
.env
```

Nunca versionar este arquivo.

---

## Exemplo

Criar:

```
.env.example
```

Conteúdo:

```env
NODE_ENV=development

PORT=3000

DATABASE_URL=postgresql://user:password@localhost:5432/metodo_sakura

JWT_SECRET=secret

JWT_EXPIRES_IN=1h
```

---

# Desenvolvimento Local

## Instalar dependências

```bash
npm install
```

---

## Subir Banco

Utilizar Docker Compose:

```bash
docker compose up -d
```

---

## Executar migrations

```bash
npx prisma migrate dev
```

---

## Gerar Prisma Client

```bash
npx prisma generate
```

---

## Executar aplicação

```bash
npm run start:dev
```

---

# Docker

O projeto deverá possuir:

```
docker-compose.yml
```

Responsável por subir:

- PostgreSQL
- Serviços auxiliares futuros

---

# Exemplo Docker Compose

```yaml
services:

  postgres:
    image: postgres:17
    container_name: metodo-sakura-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: metodo_sakura
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data


volumes:

  postgres_data:
```

---

# Build da Aplicação

Gerar build:

```bash
npm run build
```

---

# Executar Produção

Após build:

```bash
npm run start:prod
```

---

# Migração de Banco em Produção

Antes de iniciar uma nova versão:

Executar:

```bash
npx prisma migrate deploy
```

---

# Deploy Inicial

Fluxo:

```
Código

↓

Git Repository

↓

Servidor

↓

Instalar dependências

↓

Configurar .env

↓

Executar migrations

↓

Build

↓

Iniciar aplicação

```

---

# Processo de Atualização

Quando houver uma nova versão:

1. Atualizar código

```bash
git pull
```

2. Instalar dependências

```bash
npm install
```

3. Atualizar banco

```bash
npx prisma migrate deploy
```

4. Gerar build

```bash
npm run build
```

5. Reiniciar aplicação

---

# Produção

Configurações obrigatórias:

- NODE_ENV=production
- HTTPS
- Variáveis de ambiente configuradas
- Banco PostgreSQL separado

---

# Segurança Básica

Em produção:

Nunca utilizar:

```
JWT_SECRET padrão
```

Nunca expor:

```
DATABASE_URL
```

Nunca deixar:

```
DEBUG ativo
```

---

# Logs

No MVP:

Utilizar logs padrão da aplicação.

Não armazenar dados sensíveis.

Nunca registrar:

- senha
- token JWT
- informações privadas

---

# Banco de Dados

Configuração recomendada:

Produção:

```
PostgreSQL
```

Aplicação:

```
Prisma ORM
```

---

# Estrutura de Deploy Futura

O projeto deve permitir evolução para:

- CI/CD
- Docker Registry
- Cloud Run
- AWS ECS
- Kubernetes

Sem necessidade de alteração arquitetural.

---

# Checklist de Deploy

Antes de publicar:

[ ] Variáveis configuradas

[ ] Banco disponível

[ ] Migrations executadas

[ ] Build funcionando

[ ] Testes passando

[ ] Swagger funcionando

[ ] JWT configurado

---

# Referências

Este documento deve ser utilizado junto com:

- ARCHITECTURE.md
- SECURITY.md
- DATABASE.md

