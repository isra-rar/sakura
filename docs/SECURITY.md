# 🔐 Security Guidelines

> Método Sakura
>
> Versão: 1.0
>
> Documento oficial de segurança da aplicação.

---

# Objetivo

Este documento define os padrões obrigatórios de segurança da plataforma Método Sakura.

Toda funcionalidade desenvolvida deve respeitar estas regras.

O sistema deve proteger:

- dados dos usuários
- credenciais
- informações pessoais
- conteúdos exclusivos
- operações administrativas

---

# Princípios de Segurança

A aplicação deve seguir:

- Security by Design
- Least Privilege
- Defense in Depth
- Zero Trust
- OWASP Top 10
- LGPD

---

# Autenticação

## Método

A autenticação será realizada utilizando:

```
JWT (JSON Web Token)
```

---

# Fluxo de Autenticação

Fluxo:

```
Usuário

↓

Login

↓

Validação de credenciais

↓

Geração JWT

↓

Envio Token

↓

Acesso aos recursos protegidos

```

---

# JWT

O token deverá conter:

```json
{
  "sub": "user-id",
  "email": "usuario@email.com",
  "role": "USER"
}
```

---

# Configuração JWT

Nunca deixar valores fixos no código.

Obrigatório utilizar:

```
ConfigModule
```

Exemplo:

```
JWT_SECRET

JWT_EXPIRES_IN
```

---

# Expiração

MVP:

Access Token:

```
1 hora
```

Futuro:

Refresh Token.

---

# Senhas

## Armazenamento

Senhas nunca podem ser armazenadas em texto puro.

Obrigatório:

```
bcrypt
```

---

# Hash

Configuração recomendada:

```
salt rounds: 12
```

---

# Comparação

Nunca comparar senha diretamente.

Errado:

```typescript
password === user.password
```

Correto:

```typescript
bcrypt.compare()
```

---

# Cadastro

Antes de salvar:

Validar:

- email
- senha
- nome

Depois:

- gerar hash
- salvar usuário

---

# Autorização

O sistema utilizará:

```
RBAC
(Role Based Access Control)
```

---

# Roles

## USER

Usuário comum.

Permissões:

- acessar conteúdo
- responder quiz
- acompanhar progresso
- registrar peso

---

## ADMIN

Administrador.

Permissões:

- gerenciar usuários
- gerenciar conteúdos
- gerenciar configurações

---

# Guards

Rotas protegidas devem utilizar:

```
AuthGuard
```

Rotas administrativas:

```
RolesGuard
```

---

# Exemplo

Usuário:

```
GET /modules
```

Permitido.

---

Usuário:

```
POST /admin/modules
```

Bloqueado.

Resposta:

```
403 Forbidden
```

---

# Validação de Entrada

Toda entrada deve ser validada.

Obrigatório:

```
class-validator
```

---

# Validation Pipe Global

Configuração obrigatória:

```typescript
ValidationPipe({
 whitelist: true,
 forbidNonWhitelisted: true,
 transform: true
})
```

---

# Proteção contra dados extras

Exemplo:

Request:

```json
{
"name":"Maria",
"admin":true
}
```

O campo:

```
admin
```

deve ser removido.

---

# SQL Injection

Proteção através de:

- Prisma ORM
- Queries parametrizadas

Nunca utilizar SQL concatenado.

---

# XSS

Proteções:

- Sanitização de entrada
- Escape de conteúdo
- Não renderizar HTML sem validação

---

# CSRF

API REST utilizando JWT não depende de cookies.

Caso cookies sejam adicionados no futuro:

Implementar:

- CSRF Token
- SameSite Cookies

---

# CORS

Nunca utilizar:

```typescript
origin: "*"
```

Produção:

Permitir apenas domínios conhecidos.

Exemplo:

```
https://metodosakura.com
```

---

# Helmet

Obrigatório utilizar:

```
helmet
```

Protege headers HTTP.

---

# Headers de Segurança

Utilizar:

- X-Content-Type-Options
- X-Frame-Options
- Content-Security-Policy
- Strict-Transport-Security

---

# Rate Limit

Objetivo:

Evitar abuso e ataques de força bruta.

---

## Geral

```
100 requests/minuto
```

---

## Login

Mais restritivo:

```
10 requests/minuto
```

---

## Upload

```
20 requests/minuto
```

---

# Bloqueio de Tentativas

Futuro:

Após várias tentativas:

- bloquear temporariamente
- enviar alerta

---

# Upload de Arquivos

Arquivos devem validar:

- extensão
- MIME type
- tamanho

Permitidos:

```
jpg
jpeg
png
webp
```

---

# Limite

Máximo:

```
5MB
```

---

# Armazenamento

MVP:

Storage local.

Futuro:

- S3
- Cloudflare R2

---

# Logs

Nunca registrar:

- senha
- token JWT
- dados sensíveis

---

# Logs permitidos:

- usuário autenticado
- ação realizada
- erro
- timestamp

---

# Auditoria

Registrar:

- login
- logout futuro
- alteração de senha
- alteração de perfil
- ações administrativas
- criação de conteúdo

---

# Tratamento de Erros

Nunca retornar:

- stack trace
- detalhes internos
- SQL errors

---

# Exemplo errado:

```json
{
"error":
"PrismaClientKnownRequestError..."
}
```

---

# Exemplo correto:

```json
{
"message":
"Erro ao processar solicitação."
}
```

---

# Variáveis de Ambiente

Nunca versionar:

```
.env
```

Obrigatório:

```
.env.example
```

---

# Dados Sensíveis

Nunca armazenar:

- senha
- token
- informações desnecessárias

---

# LGPD

O sistema deve respeitar:

Lei Geral de Proteção de Dados.

---

# Dados coletados

Exemplos:

- nome
- email
- peso
- altura
- objetivos

---

# Princípios LGPD

Seguir:

- finalidade
- necessidade
- transparência
- segurança
- prevenção

---

# Direito do Usuário

Futuro:

Permitir:

- exportação dos dados
- exclusão da conta
- consulta dos dados armazenados

---

# Banco de Dados

Regras:

- nunca expor banco publicamente
- usar usuário específico
- senha forte
- backup automático

---

# Produção

Obrigatório:

HTTPS

---

# Backup

Configurar:

- backup diário
- retenção mínima de 30 dias
- testes de restauração

---

# Dependências

Manter:

- Node atualizado
- NestJS atualizado
- Prisma atualizado

Executar:

```bash
npm audit
```

periodicamente.

---

# Segurança no Desenvolvimento

Antes de criar uma feature:

Verificar:

- autenticação necessária?
- autorização necessária?
- dados sensíveis?
- validação?
- logs?
- testes?

---

# Checklist de Segurança

Antes de liberar uma funcionalidade:

[ ] Possui autenticação?

[ ] Possui autorização?

[ ] Valida entrada?

[ ] Protege dados?

[ ] Possui tratamento de erro?

[ ] Possui logs seguros?

[ ] Possui testes?

---

# Futuras Melhorias

Versão 2:

- Refresh Token
- OAuth Google
- OAuth Apple
- MFA
- Criptografia de campos sensíveis
- Detecção de fraude
- SIEM
- Monitoramento avançado

---

# Referências

Este documento deve ser utilizado junto com:

- ARCHITECTURE.md
- API.md
- BUSINESS_RULES.md
- DATABASE.md
- .guardrails/security.md
