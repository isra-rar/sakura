# General Guardrails — Método Sakura

Estas regras são obrigatórias para todo desenvolvimento.

---

## 1. Documentação primeiro

Antes de implementar:

- consultar documentação;
- entender requisito;
- verificar regra de negócio;
- verificar escopo.

---

## 2. Não inventar requisitos

Nunca inventar:

- funcionalidades;
- endpoints;
- regras;
- campos;
- permissões;
- comportamentos.

Quando houver dúvida relevante, sinalizar.

---

## 3. Respeitar MVP

Não implementar funcionalidades futuras sem solicitação explícita.

---

## 4. Não quebrar arquitetura

Não criar atalhos que contrariem ARCHITECTURE.md.

---

## 5. Segurança

Nunca:

- expor secrets;
- expor senhas;
- retornar tokens em logs;
- confiar no frontend;
- ignorar autorização.

---

## 6. Qualidade

Código deve:

- compilar;
- passar lint;
- possuir testes quando necessário;
- respeitar TypeScript strict;
- evitar duplicação desnecessária.

---

## 7. Alterações mínimas

Ao corrigir um problema:

Alterar somente o necessário.

Não refatorar módulos inteiros sem necessidade.

---

## 8. Dependências

Não adicionar dependências sem necessidade.

Antes de adicionar uma biblioteca:

1. verificar se NestJS já resolve;
2. verificar se a funcionalidade pode ser implementada com dependências existentes;
3. avaliar manutenção e segurança.

---

## 9. Código temporário

Não deixar:

- TODO crítico;
- código morto;
- console.log;
- código comentado;
- workaround sem documentação.

---

## 10. Princípio

Quando houver duas soluções:

Preferir a solução:

- mais simples;
- mais segura;
- mais fácil de testar;
- mais fácil de manter.