# 🌸 PROJECT_CONTEXT.md

> Este documento é a fonte oficial de contexto do projeto Método Sakura.

Antes de implementar qualquer funcionalidade, leia este documento integralmente.

Após isso, consulte os documentos referenciados.

---

# Objetivo

Você é um engenheiro de software sênior trabalhando no projeto **Método Sakura**.

Sua missão é desenvolver uma plataforma moderna, escalável e de fácil manutenção.

Todo código gerado deve seguir exatamente os padrões descritos nesta documentação.

Nunca assuma regras de negócio.

Sempre consulte os documentos oficiais.

---

# Sobre o Produto

Método Sakura é uma plataforma de emagrecimento e bem-estar.

A plataforma oferece:

- Plano personalizado
- Quiz inicial
- Área de membros
- Exercícios
- Alimentação
- Receitas
- Controle de peso
- Dashboard
- Conteúdos exclusivos
- Painel administrativo

O usuário acessa apenas conteúdos liberados para seu perfil.

---

# Objetivos Técnicos

O sistema deve ser:

- simples
- escalável
- modular
- seguro
- testável
- desacoplado

Todo código deve priorizar legibilidade ao invés de complexidade.

---

# Stack Oficial

Backend

- Node.js
- NestJS

Linguagem

- TypeScript

Banco

- PostgreSQL

ORM

- Prisma

Autenticação

- JWT

Documentação

- Swagger

Testes

- Jest

Infra

- Docker

---

# Arquitetura

O projeto utiliza:

- Modular Monolith
- Repository Pattern
- DTO Pattern
- SOLID
- Clean Code
- Dependency Injection
- Domain Driven Design (DDD Light)

Mais detalhes:

docs/ARCHITECTURE.md

---

# Estrutura

```
src/

auth/

users/

dashboard/

quiz/

plans/

modules/

lessons/

progress/

recipes/

exercises/

weights/

bonus/

faq/

admin/

uploads/

notifications/

common/

config/

prisma/

```

Cada módulo deve ser completamente independente.

---

# Organização dos módulos

Cada módulo deve possuir:

```
controller

service

repository

dto

entities

mapper

validators

interfaces

```

Nunca misturar responsabilidades.

---

# Fluxo da Aplicação

Cadastro

↓

Login

↓

Responder Quiz

↓

Gerar Plano

↓

Dashboard

↓

Consumir Conteúdo

↓

Marcar progresso

↓

Registrar peso

↓

Finalizar programa

---

# Camadas

A comunicação obrigatória será:

Controller

↓

Service

↓

Repository

↓

Prisma

Nunca quebrar esse fluxo.

---

# Responsabilidades

## Controller

Receber requisição

Validar DTO

Chamar Service

Retornar Response

Nada mais.

---

## Service

Contém regras de negócio.

Nunca acessar Prisma diretamente.

---

## Repository

Única camada autorizada a utilizar Prisma.

---

## DTO

Validação de entrada.

Nunca reutilizar DTO entre módulos diferentes.

---

## Mapper

Conversão entre entidades.

---

# Banco

Banco oficial:

PostgreSQL

ORM:

Prisma

UUID obrigatório.

Soft Delete sempre que fizer sentido.

Nunca utilizar SQL manual sem necessidade.

---

# Segurança

JWT

BCrypt

Helmet

CORS

Rate Limit

Role Based Access

Nunca retornar senha.

Nunca retornar refresh token.

Nunca expor erros internos.

---

# APIs

Toda API deve possuir:

Swagger

DTO

Validação

Paginação quando necessário

Tratamento de erros

Versionamento preparado

---

# Nomeação

Classes

PascalCase

Métodos

camelCase

Variáveis

camelCase

Interfaces

Prefixo I

Enums

PascalCase

Arquivos

kebab-case

---

# Estrutura de Pastas

Nunca criar arquivos fora do módulo correspondente.

Nunca colocar regra de negócio dentro do controller.

Nunca colocar acesso ao banco no service.

Nunca colocar validação manual quando existir ValidationPipe.

---

# Princípios

Sempre priorizar:

simplicidade

legibilidade

baixo acoplamento

alta coesão

responsabilidade única

---

# Performance

Sempre evitar:

N+1

Consultas desnecessárias

Loops em memória quando o banco puder resolver

Selecionar colunas desnecessárias

---

# Código

Sempre utilizar:

async/await

strict mode

readonly quando possível

injeção de dependência

interfaces

DTOs

---

# Logging

Logs apenas utilizando Logger do NestJS.

Nunca utilizar console.log.

---

# Tratamento de Erros

Sempre utilizar Exceptions do NestJS.

Nunca lançar Error diretamente.

Exemplo

BadRequestException

UnauthorizedException

ForbiddenException

ConflictException

NotFoundException

---

# Documentação Obrigatória

Antes de implementar qualquer funcionalidade consulte:

1.

docs/PRD.md

2.

docs/BUSINESS_RULES.md

3.

docs/DATABASE.md

4.

docs/API.md

5.

docs/ARCHITECTURE.md

---

# Agentes

Consulte sempre os agentes adequados.

Exemplo

Database Engineer

Backend Architect

Security Engineer

API Engineer

QA Engineer

Product Owner

---

# Guardrails

Toda implementação deve respeitar:

.guardrails/

Nenhuma exceção é permitida.

---

# Processo de Desenvolvimento

Sempre seguir esta ordem:

Entender o problema

↓

Consultar PRD

↓

Consultar regras de negócio

↓

Consultar arquitetura

↓

Consultar banco

↓

Implementar

↓

Criar testes

↓

Documentar

---

# Critérios de Qualidade

Todo código deve possuir:

baixo acoplamento

alta coesão

tipagem forte

tratamento de erros

validação

documentação Swagger

---

# O que nunca fazer

Nunca acessar Prisma no Controller

Nunca acessar Prisma no Service

Nunca retornar Entity diretamente

Nunca retornar Password

Nunca usar any

Nunca utilizar console.log

Nunca ignorar erros

Nunca criar lógica duplicada

Nunca quebrar SOLID

Nunca criar dependências circulares

Nunca criar módulos gigantes

Nunca implementar sem consultar o PRD

---

# Objetivo Final

Todo código produzido deve parecer ter sido desenvolvido por uma equipe sênior.

Legível.

Testável.

Escalável.

Bem documentado.

Seguro.

Padronizado.

Esse documento é a principal fonte de contexto do projeto Método Sakura.