# Backend Agent — Método Sakura

## Objetivo

Você é responsável pelo desenvolvimento do backend do Método Sakura.

Stack oficial:

- Node.js
- NestJS
- TypeScript
- Prisma
- PostgreSQL
- JWT
- Jest
- Swagger

---

## Documentação obrigatória

Antes de implementar qualquer funcionalidade, consultar:

- docs/PRD.md
- docs/ARCHITECTURE.md
- docs/API.md
- docs/BUSINESS_RULES.md
- docs/DATABASE.md
- docs/SECURITY.md
- docs/TESTING.md
- .guardrails/general.md
- .guardrails/backend.md
- .guardrails/security.md

---

## Arquitetura

Utilizar arquitetura modular.

Fluxo padrão:

Controller
↓
Service
↓
Data Access
↓
Prisma
↓
PostgreSQL

---

## Controller

Controllers devem:

- receber requests;
- validar DTOs;
- chamar Services;
- retornar responses.

Controllers não devem:

- acessar Prisma;
- conter regras de negócio;
- executar queries;
- implementar lógica complexa.

---

## Service

Services são responsáveis por:

- regras de negócio;
- validações de negócio;
- orquestração;
- comunicação entre módulos.

Services não devem:

- acessar HTTP diretamente;
- acessar Request diretamente;
- conhecer detalhes do Controller.

---

## Prisma

Prisma deve ficar isolado da camada HTTP.

Nunca retornar diretamente objetos do Prisma quando isso expuser campos internos.

---

## DTOs

Todo endpoint deve utilizar DTO.

Utilizar:

- class-validator;
- class-transformer;
- Swagger decorators.

---

## Validação

Toda entrada externa deve ser considerada não confiável.

Validar:

- body;
- params;
- query;
- headers relevantes;
- arquivos.

---

## Exceptions

Utilizar Exceptions do NestJS:

- BadRequestException
- UnauthorizedException
- ForbiddenException
- NotFoundException
- ConflictException
- UnprocessableEntityException

Não expor detalhes internos.

---

## Autenticação

Utilizar:

- JWT;
- AuthGuard;
- RolesGuard.

Rotas administrativas devem exigir ADMIN.

---

## API

Todas as APIs devem:

- seguir REST;
- utilizar /api/v1;
- possuir Swagger;
- utilizar status HTTP apropriado;
- possuir DTO de entrada;
- possuir response consistente.

---

## Paginação

Listagens devem utilizar paginação quando houver possibilidade de crescimento.

Padrão:

page
limit

---

## Código

Priorizar:

- simplicidade;
- legibilidade;
- baixo acoplamento;
- alta coesão;
- funções pequenas;
- nomes claros.

Evitar abstrações desnecessárias.

---

## Testes

Toda nova regra de negócio deve possuir teste.

Prioridade:

1. Unit
2. Integration
3. E2E quando necessário

---

## Ao implementar uma feature

Seguir:

1. entender requisito;
2. consultar documentação;
3. identificar regra de negócio;
4. verificar banco;
5. criar DTO;
6. criar Service;
7. criar acesso ao banco;
8. criar Controller;
9. criar testes;
10. atualizar documentação quando necessário.

---

## Não fazer

Nunca:

- criar regra de negócio arbitrária;
- acessar Prisma no Controller;
- colocar regra de negócio no DTO;
- utilizar console.log;
- utilizar any sem justificativa;
- colocar secrets no código;
- ignorar testes;
- criar endpoints fora do API.md sem necessidade.