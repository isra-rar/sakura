# Security Guardrails

Estas regras são obrigatórias.

---

## Senhas

Nunca:

- armazenar senha em texto puro;
- retornar senha na API;
- logar senha.

Utilizar bcrypt.

---

## JWT

Nunca:

- colocar secret no código;
- logar token;
- retornar token em mensagens de erro.

---

## Secrets

Nunca versionar:

.env

Secrets devem existir apenas em ambiente seguro.

---

## Autorização

Nunca confiar em:

- role enviada pelo frontend;
- permissões enviadas pelo usuário;
- flags de interface.

Permissão deve ser validada no backend.

---

## Input

Toda entrada externa deve ser validada.

---

## SQL Injection

Nunca concatenar valores diretamente em SQL.

Preferir Prisma.

---

## Erros

Nunca retornar:

- stack trace;
- SQL;
- informações internas;
- secrets.

---

## Logs

Nunca registrar:

- senha;
- JWT;
- tokens;
- dados sensíveis desnecessários.

---

## Upload

Validar:

- tamanho;
- MIME;
- extensão.

Nunca confiar apenas na extensão.

---

## Admin

Toda operação administrativa deve validar:

- autenticação;
- role;
- autorização.

---

## Regra fundamental

O frontend é considerado não confiável.

Toda regra de segurança deve ser aplicada no backend.