# 🌸 Método Sakura

> Plataforma inteligente de emagrecimento, saúde e bem-estar baseada em planos personalizados, acompanhamento diário e criação de hábitos saudáveis.

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![Node](https://img.shields.io/badge/Node.js-22.x-green)
![NestJS](https://img.shields.io/badge/NestJS-11-red)
![Prisma](https://img.shields.io/badge/Prisma-ORM-blue)
![Postgres](https://img.shields.io/badge/PostgreSQL-17-blue)
![License](https://img.shields.io/badge/license-Private-lightgrey)

---

# 📖 Sobre o Projeto

O **Método Sakura** é uma plataforma digital de emagrecimento e bem-estar desenvolvida para entregar uma experiência personalizada ao usuário.

Através de um questionário inicial, a plataforma identifica o perfil do usuário e disponibiliza um plano personalizado contendo:

- Exercícios
- Alimentação
- Receitas
- Acompanhamento
- Controle de peso
- Progresso diário
- Área de membros
- Conteúdos exclusivos

O nome **Sakura (桜)** representa renovação, transformação e um novo começo.

Nossa missão é ajudar pessoas a desenvolver hábitos saudáveis através de pequenas evoluções diárias.

---

# 🎯 Objetivos

O Método Sakura busca oferecer uma plataforma capaz de:

- Personalizar o plano de cada usuário
- Melhorar a experiência de acompanhamento
- Centralizar conteúdos exclusivos
- Facilitar o acompanhamento da evolução
- Motivar através de pequenas conquistas diárias
- Permitir expansão para aplicativo mobile

---

# 🚀 Tecnologias

## Backend

- Node.js
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT
- Passport
- Bcrypt
- Swagger
- Docker

## Qualidade

- ESLint
- Prettier
- Husky
- Commitlint

## Infraestrutura

- Docker
- Docker Compose
- GitHub Actions

---

# 🏛 Arquitetura

O projeto segue uma arquitetura baseada em módulos do NestJS.

Também adota conceitos de:

- SOLID
- Clean Code
- Repository Pattern
- DTO Pattern
- Modular Monolith
- DDD Light

Mais detalhes em:

```
docs/ARCHITECTURE.md
```

---

# 📚 Documentação

Toda documentação encontra-se na pasta:

```
docs/
```

## Índice

| Documento | Descrição |
|------------|-----------|
| PRD.md | Documento funcional do produto |
| ARCHITECTURE.md | Arquitetura da aplicação |
| DATABASE.md | Modelagem do banco |
| API.md | Especificação REST |
| BUSINESS_RULES.md | Regras de negócio |
| SECURITY.md | Segurança |
| TESTING.md | Estratégia de testes |
| DEPLOYMENT.md | Deploy |
| ROADMAP.md | Evolução do produto |
| CONTRIBUTING.md | Guia de contribuição |

---

# 🤖 Inteligência Artificial

Este projeto foi estruturado para trabalhar em conjunto com ferramentas de IA como:

- GitHub Copilot
- Claude Code
- Cursor
- ChatGPT

Os documentos abaixo fornecem contexto para geração de código:

```
PROJECT_CONTEXT.md

.agents/

.guardrails/

.github/copilot-instructions.md
```

---

# 📂 Estrutura do Projeto

```
metodo-sakura/

src/

docs/

.agents/

.guardrails/

.github/

docker/

prisma/

test/

```

---

# 🔐 Segurança

A autenticação utiliza:

- JWT
- BCrypt
- Guards do NestJS
- Role Based Access Control (RBAC)

Mais detalhes:

```
docs/SECURITY.md
```

---

# 🗄 Banco de Dados

Banco oficial:

```
PostgreSQL
```

ORM:

```
Prisma
```

Toda modelagem está documentada em:

```
docs/DATABASE.md
```

---

# 📦 Instalação

## Clonar projeto

```bash
git clone git@github.com:empresa/metodo-sakura.git
```

## Entrar na pasta

```bash
cd metodo-sakura
```

## Instalar dependências

```bash
npm install
```

## Configurar ambiente

Copie:

```bash
.env.example
```

para

```bash
.env
```

---

# 🐳 Docker

Subir ambiente

```bash
docker compose up -d
```

---

# ▶️ Executando

Modo desenvolvimento

```bash
npm run start:dev
```

Build

```bash
npm run build
```

Produção

```bash
npm run start:prod
```

---

# 🧪 Testes

Unitários

```bash
npm run test
```

Cobertura

```bash
npm run test:cov
```

E2E

```bash
npm run test:e2e
```

---

# 📑 API

Swagger

```
http://localhost:3000/docs
```

---

# 📌 Roadmap

Consulte:

```
docs/ROADMAP.md
```

---

# 🤝 Contribuição

Leia antes:

```
docs/CONTRIBUTING.md
```

---

# 📜 Licença

Projeto privado.

Todos os direitos reservados.

---

# 🌸 Filosofia Sakura

A flor de cerejeira simboliza transformação.

Da mesma forma, acreditamos que pequenas mudanças diárias podem gerar grandes resultados ao longo do tempo.

Cada funcionalidade desta plataforma deve seguir esse princípio:

> Simplicidade.
> Consistência.
> Evolução contínua.

---

# 📎 Documentos Importantes

Antes de iniciar qualquer desenvolvimento, leia na seguinte ordem:

1. PROJECT_CONTEXT.md
2. docs/PRD.md
3. docs/BUSINESS_RULES.md
4. docs/ARCHITECTURE.md
5. docs/DATABASE.md
6. docs/API.md
7. .guardrails/
8. .agents/

```
Nunca implemente funcionalidades sem consultar o PRD e as Regras de Negócio.
```