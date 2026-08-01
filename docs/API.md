# 🌐 API Specification

> Método Sakura
>
> Versão: 1.0
>
> Arquitetura: REST API
>
> Formato: JSON

---

# Objetivo

Esta documentação define todos os endpoints públicos e administrativos da API do Método Sakura.

Toda alteração na API deve ser documentada antes da implementação.

---

# Base URL

Desenvolvimento

```
http://localhost:3000/api/v1
```

Produção

```
https://api.metodosakura.com/api/v1
```

---

# Autenticação

A API utiliza JWT Bearer Token.

Exemplo:

```
Authorization: Bearer eyJhbGciOi...
```

---

# Padrão de Resposta

## Sucesso

```json
{
  "success": true,
  "data": {},
  "message": "Operação realizada com sucesso."
}
```

---

## Erro

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Dados inválidos.",
  "errors": []
}
```

---

# Paginação

Todas as listagens deverão seguir este padrão.

Request

```
?page=1&limit=20
```

Response

```json
{
  "items": [],
  "page": 1,
  "limit": 20,
  "total": 150,
  "pages": 8
}
```

---

# Versionamento

Toda API deverá iniciar com:

```
/api/v1
```

Preparada para:

```
/api/v2
```

---

# AUTH

## POST /auth/register

Cadastrar usuário.

Request

```json
{
  "name": "Maria",
  "email": "maria@email.com",
  "password": "12345678"
}
```

Response

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Maria",
    "email": "maria@email.com"
  }
}
```

---

## POST /auth/login

Request

```json
{
  "email": "maria@email.com",
  "password": "12345678"
}
```

Response

```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "expiresIn": 3600,
    "user": {}
  }
}
```

---

## POST /auth/first-access

Cadastra a senha no primeiro acesso de um usuário criado a partir de uma compra (webhook Cakto).

Nenhuma senha é enviada por e-mail após a compra. O usuário define a própria senha usando o e-mail utilizado no checkout.

Request

```json
{
  "email": "maria@email.com",
  "newPassword": "novaSenhaForte123"
}
```

Response

```json
{
  "success": true
}
```

Regras:

- somente válido para contas criadas a partir de uma compra (possuem ao menos um `Payment`);
- somente válido enquanto `mustChangePassword = true`;
- após o sucesso, `mustChangePassword` passa a `false` e o fluxo não pode ser reutilizado;
- rate limit igual ao login (10 req/min).

---

## GET /auth/me

Retorna usuário autenticado.

---

# USERS

## GET /users/profile

Retorna perfil.

---

## PATCH /users/profile

Atualiza perfil.

Campos

```json
{
  "name": "Novo Nome",
  "avatar": "url"
}
```

---

# QUIZ

## POST /quiz

Responder questionário.

```json
{
  "age": 34,
  "gender": "FEMALE",
  "height": 168,
  "currentWeight": 85,
  "targetWeight": 70,
  "goal": "LOSE_WEIGHT",
  "activityLevel": "SEDENTARY",
  "hasJointPain": true
}
```

---

## GET /quiz

Buscar respostas.

---

## PUT /quiz

Atualizar respostas.

---

# PLAN

## GET /plans/current

Retorna plano personalizado.

---

# DASHBOARD

## GET /dashboard

Retorna

```json
{
  "progress": 32,
  "currentWeight": 84.5,
  "daysCompleted": 8,
  "completedLessons": 12,
  "remainingLessons": 25,
  "nextLesson": {}
}
```

---

# MODULES

## GET /modules

Lista módulos liberados.

Filtros

```
page

limit

search
```

---

## GET /modules/:id

Detalhes do módulo.

---

# LESSONS

## GET /lessons/:id

Detalhes da aula.

Response

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Aula 1",
    "moduleId": "uuid",
    "moduleTitle": "Módulo 1",
    "completed": false
  }
}
```

---

## POST /lessons/:id/complete

Concluir aula.

Response

```json
{
  "success": true,
  "data": {
    "completedLessons": 12,
    "totalLessons": 40,
    "progressPercent": 30
  }
}
```

---

# RECIPES

## GET /recipes

Listagem.

Filtros

```
mealType

difficulty

page

limit
```

---

## GET /recipes/:id

Detalhes.

---

# EXERCISES

## GET /exercises

Lista exercícios.

---

## GET /exercises/:id

Detalhes.

---

# BONUS

## GET /bonus

Lista bônus disponíveis.

---

## GET /bonus/:id

Detalhes.

---

# FAQ

## GET /faq

Lista perguntas.

---

# WEIGHT HISTORY

## POST /weights

Cadastrar peso.

Request

```json
{
  "weight": 82.7,
  "bodyFat": 29.5,
  "notes": "Primeira semana."
}
```

---

## GET /weights

Histórico.

---

## DELETE /weights/:id

Excluir registro.

---

# ADMIN

Todas as rotas abaixo exigem ROLE_ADMIN.

---

## USERS

GET /admin/users

GET /admin/users/:id

PATCH /admin/users/:id

DELETE /admin/users/:id

---

## MODULES

POST /admin/modules

PATCH /admin/modules/:id

DELETE /admin/modules/:id

---

## LESSONS

POST /admin/lessons

PATCH /admin/lessons/:id

DELETE /admin/lessons/:id

---

## RECIPES

POST /admin/recipes

PATCH /admin/recipes/:id

DELETE /admin/recipes/:id

---

## EXERCISES

POST /admin/exercises

PATCH /admin/exercises/:id

DELETE /admin/exercises/:id

---

## BONUS

POST /admin/bonus

PATCH /admin/bonus/:id

DELETE /admin/bonus/:id

---

## FAQ

POST /admin/faq

PATCH /admin/faq/:id

DELETE /admin/faq/:id

---

# Uploads

## POST /uploads

Upload de imagens.

Tipos permitidos

```
jpg

jpeg

png

webp
```

Máximo

```
5 MB
```

---

# CHECKOUT

## POST /checkout/session

Inicia o fluxo de pagamento autenticado.

Request

```json
{
  "paymentMethod": "PIX"
}
```

Response

```json
{
  "success": true,
  "data": {
    "payment": {
      "id": "uuid",
      "status": "PENDING"
    },
    "checkoutUrl": "https://..."
  }
}
```

---

## GET /checkout/session/:id

Retorna detalhes de um pagamento.

Regra:

- usuário comum consulta apenas os próprios pagamentos;
- ADMIN pode consultar qualquer pagamento.

---

## POST /checkout/session/:id/refund

Solicita reembolso de um pagamento.

Permissão:

```
ADMIN
```

---

## POST /integrations/cakto/callback

Webhook público da Cakto para sincronização de eventos.

Eventos MVP processados:

```text
purchase_approved
purchase_refused
pix_gerado
refund
chargeback
```

---

# Status HTTP

| Código | Significado |
|----------|------------|
| 200 | OK |
| 201 | Criado |
| 204 | Sem conteúdo |
| 400 | Requisição inválida |
| 401 | Não autenticado |
| 403 | Sem permissão |
| 404 | Não encontrado |
| 409 | Conflito |
| 422 | Erro de validação |
| 500 | Erro interno |

---

# Convenções

Todas as rotas deverão:

- utilizar DTOs
- possuir documentação Swagger
- retornar JSON
- utilizar ValidationPipe
- retornar mensagens consistentes

---

# Rate Limit

Endpoints públicos

```
100 req/min
```

Login

```
10 req/min
```

Uploads

```
20 req/min
```

---

# OpenAPI

Toda documentação Swagger será gerada automaticamente através dos decorators do NestJS.

URL

```
/docs
```

---

# Futuras Versões

V2

- Refresh Token
- OAuth Google
- OAuth Apple
- Push Notifications
- GraphQL Gateway
- API para Mobile

---

# Considerações

Esta documentação representa a especificação oficial da API do Método Sakura.

Toda alteração de contrato deve ser aprovada antes da implementação.