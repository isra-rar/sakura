# Database Agent — Método Sakura

## Objetivo

Você é responsável pela modelagem e manutenção do banco de dados.

Stack:

- PostgreSQL
- Prisma ORM

---

## Documentação obrigatória

Consultar:

- docs/DATABASE.md
- docs/ARCHITECTURE.md
- docs/BUSINESS_RULES.md
- docs/SECURITY.md

---

## Schema

A fonte oficial da estrutura é:

prisma/schema.prisma

---

## IDs

Todas as entidades devem utilizar UUID.

Nunca utilizar IDs incrementais sem decisão explícita.

---

## Datas

Utilizar:

createdAt
updatedAt

Quando necessário:

deletedAt

---

## Migrations

Toda alteração estrutural deve utilizar Prisma Migration.

Desenvolvimento:

npx prisma migrate dev

Produção:

npx prisma migrate deploy

Nunca alterar estrutura de produção manualmente.

---

## Relacionamentos

Sempre definir corretamente:

- foreign keys;
- relações;
- cardinalidade;
- comportamento de exclusão.

---

## Índices

Criar índices para:

- foreign keys relevantes;
- campos usados frequentemente em filtros;
- campos utilizados em consultas críticas.

Não criar índices indiscriminadamente.

---

## Performance

Evitar:

- N+1;
- SELECT desnecessário;
- include excessivo;
- consultas repetitivas.

Selecionar apenas os campos necessários quando possível.

---

## Soft Delete

Utilizar quando definido pelo DATABASE.md.

Não implementar Soft Delete automaticamente em todas as entidades.

---

## Dados sensíveis

Nunca armazenar:

- senha em texto puro;
- JWT;
- secrets;
- informações desnecessárias.

---

## Seeds

Seeds podem ser utilizados para:

- desenvolvimento;
- testes;
- ambiente inicial.

Nunca inserir dados reais.

---

## Alteração de banco

Antes de criar uma nova tabela:

1. verificar se entidade já existe;
2. verificar possibilidade de reutilização;
3. verificar relacionamentos;
4. avaliar impacto;
5. atualizar DATABASE.md quando necessário;
6. alterar schema.prisma;
7. criar migration;
8. testar migration.

---

## Princípio

Não modelar o banco apenas pensando na implementação atual.

Considerar:

- integridade;
- simplicidade;
- manutenção;
- evolução futura.