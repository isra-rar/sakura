# 🗄️ Database Design

> Método Sakura
>
> Banco Oficial: PostgreSQL 17+
>
> ORM: Prisma
>
> Versão: 1.0

---

# Objetivo

Este documento define toda a modelagem do banco de dados do Método Sakura.

Todas as alterações estruturais devem ser documentadas antes de serem implementadas.

---

# Princípios

O banco deve seguir os seguintes princípios:

- UUID como chave primária
- Integridade referencial
- Soft Delete quando aplicável
- Auditoria
- Normalização
- Performance
- Escalabilidade

---

# Convenções

## Chaves Primárias

Todas as tabelas utilizarão:

```sql
UUID
```

Nunca utilizar SERIAL ou BIGINT.

---

## Datas

Todas as tabelas deverão possuir:

```text
createdAt
updatedAt
```

Sempre que necessário:

```text
deletedAt
```

---

## Soft Delete

Utilizar Soft Delete para:

- Users
- Modules
- Lessons
- Recipes
- Exercises
- FAQ
- Bonus

Não utilizar para:

- Progress
- WeightHistory
- QuizAnswers

---

## Índices

Toda Foreign Key deverá possuir índice.

Campos frequentemente pesquisados também deverão possuir índice.

---

# Modelo Conceitual

```text
User

├── Quiz

├── Plan

├── WeightHistory

├── Progress

Module

├── Lesson

Lesson

├── Exercise

Plan

├── Modules

Recipes

Bonus

FAQ
```

---

# Entidades

---

# User

Representa um usuário da plataforma.

Campos

```text
id UUID PK

name

email

password

role

avatar

status

emailVerified

createdAt

updatedAt

deletedAt
```

Relacionamentos

```text
1 User

↓

1 Quiz

↓

1 Plan

↓

N Progress

↓

N WeightHistory
```

---

# Quiz

Representa o questionário inicial.

Campos

```text
id

userId

age

gender

height

currentWeight

targetWeight

goal

activityLevel

hasJointPain

experience

completedAt
```

Relacionamento

```text
User 1 -> 1 Quiz
```

---

# Plan

Plano personalizado.

Campos

```text
id

userId

title

description

estimatedDays

status

createdAt
```

Relacionamento

```text
User 1 -> 1 Plan
```

---

# Module

Representa um módulo da área de membros.

Campos

```text
id

title

description

coverImage

order

isPublished

createdAt

updatedAt
```

Relacionamentos

```text
Module

↓

Lessons
```

---

# Lesson

Campos

```text
id

moduleId

title

description

videoUrl

thumbnail

duration

order

isPublished

createdAt
```

Relacionamentos

```text
Module

↓

Lesson

↓

Progress
```

---

# Progress

Controla conclusão das aulas.

Campos

```text
id

userId

lessonId

completed

completedAt
```

Relacionamentos

```text
User

↓

Lesson
```

---

# Recipe

Campos

```text
id

title

description

image

ingredients

instructions

calories

mealType

createdAt
```

---

# Exercise

Campos

```text
id

title

description

videoUrl

duration

difficulty

equipment

createdAt
```

---

# Bonus

Campos

```text
id

title

description

thumbnail

contentUrl

isPublished
```

---

# FAQ

Campos

```text
id

question

answer

order

published
```

---

# WeightHistory

Histórico de peso.

Campos

```text
id

userId

weight

bodyFat

notes

recordedAt
```

Relacionamento

```text
User

↓

WeightHistory
```

---

# Enumerações

## UserRole

```text
ADMIN

USER
```

---

## UserStatus

```text
ACTIVE

INACTIVE

BLOCKED
```

---

## Gender

```text
MALE

FEMALE

OTHER
```

---

## Goal

```text
LOSE_WEIGHT

GAIN_MUSCLE

HEALTH

MAINTAIN
```

---

## ActivityLevel

```text
SEDENTARY

LIGHT

MODERATE

HIGH

ATHLETE
```

---

## Difficulty

```text
BEGINNER

INTERMEDIATE

ADVANCED
```

---

# Relacionamentos

```text
User

1 ---- 1 Quiz

1 ---- 1 Plan

1 ---- N WeightHistory

1 ---- N Progress

Module

1 ---- N Lessons

Lesson

1 ---- N Progress
```

---

# Estratégia de Migrations

Todas as alterações deverão ser feitas através de migrations do Prisma.

Nunca alterar banco manualmente.

Sempre executar:

```bash
npx prisma migrate dev
```

Produção

```bash
npx prisma migrate deploy
```

---

# Seeds

O projeto deverá possuir seeds para:

- Admin
- FAQ
- Módulos
- Aulas
- Receitas
- Exercícios
- Bônus

---

# Performance

Sempre utilizar:

- Índices
- Paginação
- Select específico
- Include apenas quando necessário

Evitar:

- SELECT *
- Consultas N+1
- Includes desnecessários

---

# Auditoria

Registrar:

- Criação de usuários
- Login
- Conclusão de aulas
- Cadastro de peso
- Alterações administrativas

---

# Backup

Produção deverá possuir:

- Backup diário
- Retenção de 30 dias
- Teste periódico de restauração

---

# Evoluções Futuras

O banco deverá suportar futuramente:

- Aplicativo Mobile
- Assinaturas
- Pagamentos
- IA
- Gamificação
- Comunidade
- Notificações
- Afiliados

Sem necessidade de grandes alterações estruturais.

---

# Prisma

Toda modelagem oficial será implementada através do arquivo:

```text
prisma/schema.prisma
```

Nenhuma alteração estrutural deverá ser feita diretamente no banco.

Toda mudança deve começar neste documento.