# 🏗️ Arquitetura do Sistema

> Método Sakura
>
> Versão: 1.0
>
> Este documento define a arquitetura oficial do projeto.
>
> Nenhuma implementação pode fugir deste padrão.

---

# Objetivos

A arquitetura foi projetada para garantir:

- Alta coesão
- Baixo acoplamento
- Escalabilidade
- Fácil manutenção
- Testabilidade
- Simplicidade
- Evolução contínua

---

# Arquitetura Geral

O projeto utiliza uma arquitetura baseada em:

- Modular Monolith
- Domain Driven Design (DDD Light)
- Repository Pattern
- Dependency Injection
- SOLID
- Clean Code

A comunicação ocorre da seguinte forma:

```

HTTP Request

↓

Controller

↓

Service

↓

Repository

↓

Prisma

↓

PostgreSQL

↓

Repository

↓

Service

↓

Controller

↓

HTTP Response

```

Nunca pule uma camada.

---

# Tecnologias

## Backend

- Node.js 22+
- NestJS
- TypeScript

## Banco

- PostgreSQL

## ORM

- Prisma

## Documentação

- Swagger

## Autenticação

- JWT

## Testes

- Jest

## Containerização

- Docker

---

# Estrutura do Projeto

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

uploads/
notifications/

admin/

common/

config/

database/

```

---

# Organização dos Módulos

Cada módulo obrigatoriamente deverá possuir:

```

module/

controller/

service/

repository/

dto/

entities/

mapper/

interfaces/

validators/

constants/

enums/

```

Exemplo:

```

users/

users.controller.ts

users.service.ts

users.repository.ts

users.module.ts

dto/

entities/

mapper/

validators/

interfaces/

constants/

```

---

# Controller

Responsabilidades:

- Receber requisições
- Validar DTO
- Chamar Service
- Retornar resposta

Não pode:

- acessar banco
- implementar regra
- validar manualmente
- utilizar Prisma

Controller deve possuir menos de 100 linhas sempre que possível.

---

# Service

Responsável exclusivamente pelas regras de negócio.

Pode:

- chamar repositories
- chamar outros services
- validar regras
- lançar exceções

Não pode:

- acessar Prisma
- acessar HTTP
- acessar Request diretamente

---

# Repository

Única camada autorizada a utilizar Prisma.

Responsabilidades:

- consultas
- persistência
- filtros
- paginação

Nunca colocar regra de negócio aqui.

---

# DTO

Todo endpoint deve utilizar DTO.

Nunca utilizar Entity como Request.

DTO é responsável por:

- validação
- transformação
- documentação Swagger

Sempre utilizar:

Class Validator

Class Transformer

---

# Entity

Representa o objeto de domínio.

Não representa tabela.

Não representa DTO.

É uma abstração do domínio.

---

# Mapper

Toda conversão deverá passar por Mapper.

Exemplo

```

Prisma

↓

Entity

↓

Response DTO

```

Nunca retornar objeto do Prisma diretamente.

---

# Dependency Injection

Toda dependência deve ser injetada.

Nunca instanciar classes manualmente.

Correto

```

constructor(
private readonly usersService: UsersService
)

```

Errado

```

const service = new UsersService()

```

---

# Banco de Dados

Banco oficial

PostgreSQL

ORM

Prisma

---

# UUID

Todas as entidades utilizarão UUID.

Nunca utilizar ID incremental.

---

# Datas

Sempre utilizar:

createdAt

updatedAt

deletedAt

Nunca utilizar:

created

dateCreated

createDate

---

# Soft Delete

Sempre utilizar quando fizer sentido.

Exemplo

Usuários

Receitas

Módulos

FAQ

---

# Relacionamentos

Utilizar:

OneToOne

OneToMany

ManyToMany

Sempre utilizando Prisma.

---

# Paginação

Toda listagem deverá possuir paginação.

Padrão

```

?page=1

&limit=20

```

Resposta

```

items

page

limit

total

pages

```

---

# Filtros

Sempre aceitar:

search

sort

order

page

limit

Quando fizer sentido.

---

# Upload

MVP

Armazenamento local.

V2

Cloudflare R2

Amazon S3

---

# Autenticação

JWT

Access Token

Refresh Token ficará para V2.

---

# Permissões

RBAC

Roles

ADMIN

USER

---

# Configurações

Toda configuração deverá utilizar ConfigModule.

Nunca acessar process.env diretamente.

Correto

```

ConfigService

```

Errado

```

process.env.JWT_SECRET

```

---

# Logger

Sempre utilizar

Logger do NestJS

Nunca

console.log

---

# Exceptions

Sempre utilizar:

BadRequestException

UnauthorizedException

ForbiddenException

ConflictException

NotFoundException

InternalServerErrorException

Nunca lançar Error.

---

# Estrutura das Rotas

Exemplo

```

POST /auth/login

POST /auth/register

GET /users/me

PATCH /users/me

GET /dashboard

GET /modules

GET /lessons

POST /progress

```

Utilizar REST.

---

# Versionamento

Preparar arquitetura para:

```

/api/v1

/api/v2

```

---

# Swagger

Toda rota deverá possuir

Summary

Description

Response

Body

Authentication

Tags

Exemplos

---

# Testes

Cada módulo deverá possuir

Unit Test

Integration Test

Sempre que possível.

---

# Comunicação entre módulos

Sempre através de Services.

Nunca acessar Repository de outro módulo.

Exemplo

Correto

```

UsersService

↓

PlansService

```

Errado

```

UsersRepository

↓

PlansRepository

```

---

# Eventos

Preparar arquitetura para EventEmitter.

Exemplos futuros

Usuário criado

Plano criado

Peso registrado

Aula concluída

Compra realizada

---

# Performance

Sempre evitar

N+1

Loops desnecessários

Consultas duplicadas

Select *

Sempre selecionar apenas colunas necessárias.

---

# Segurança

Toda entrada deve ser validada.

Nunca confiar no Frontend.

Nunca expor StackTrace.

Nunca retornar Exception completa.

---

# Organização dos Arquivos

Ordem recomendada

```

Imports

Decorators

Class

Constructor

Public Methods

Private Methods

Helpers

```

---

# Nomeação

Classes

PascalCase

Interfaces

IUserRepository

Enums

UserRole

Métodos

camelCase

Variáveis

camelCase

Constantes

UPPER_CASE

Arquivos

kebab-case

---

# Princípios SOLID

Todo código deverá respeitar:

S

Responsabilidade Única

O

Aberto para extensão

Fechado para modificação

L

Substituição de Liskov

I

Segregação de Interfaces

D

Inversão de Dependência

---

# Código Limpo

Sempre

Funções pequenas

Métodos curtos

Baixa complexidade

Nomes claros

Poucos comentários

Código autoexplicativo

---

# Escalabilidade

A arquitetura deve permitir:

Aplicativo Mobile

Microserviços

Mensageria

IA

Assinaturas

Gateway de Pagamento

Sem necessidade de reescrever módulos.

---

# Referências

Este documento deve ser utilizado juntamente com:

PRD.md

DATABASE.md

API.md

BUSINESS_RULES.md

SECURITY.md

.guardrails/

.agents/

PROJECT_CONTEXT.md

---

# Conclusão

Toda implementação deve seguir rigorosamente esta arquitetura.

Em caso de conflito entre documentos, a prioridade será:

1. PROJECT_CONTEXT.md
2. PRD.md
3. BUSINESS_RULES.md
4. ARCHITECTURE.md
5. DATABASE.md
6. API.md
7. Guardrails

Nenhuma exceção deverá ser feita sem atualização da documentação.