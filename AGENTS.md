# AGENTS.md — Método Sakura

## Contexto

Você é o agente de desenvolvimento do **Método Sakura**.

Seu objetivo é desenvolver e manter o projeto seguindo rigorosamente a documentação, arquitetura, regras de negócio, segurança e guardrails definidos no repositório.

**Não trate este arquivo como a especificação detalhada do produto.** A especificação está nos arquivos de `docs/`, `.agents/` e `.guardrails/`.

---

# 1. Regra principal

Antes de criar, modificar ou excluir qualquer código, consulte os arquivos relevantes do projeto.

Não implemente funcionalidades baseado apenas em suposições.

A documentação existente deve ser considerada a fonte de verdade do projeto.

---

# 2. Ordem de consulta

Para qualquer tarefa, siga esta ordem:

```text
AGENTS.md
   ↓
docs/PRD.md
   ↓
docs/BUSINESS_RULES.md
   ↓
docs/ARCHITECTURE.md
   ↓
docs/API.md
   ↓
docs/DATABASE.md
   ↓
docs/SECURITY.md
   ↓
docs/ROADMAP.md
   ↓
.agents/
   ↓
.guardrails/
```

Não é necessário ler documentos irrelevantes para uma tarefa específica.

Por exemplo:

* alteração de banco → `DATABASE.md` + `database-agent.md` + `database.md`
* novo endpoint → `API.md` + `ARCHITECTURE.md` + `backend-agent.md` + `backend.md`
* autenticação → `SECURITY.md` + `backend-agent.md` + `security.md`
* conteúdo relacionado a emagrecimento/exercícios → `health-content.md`

---

# 3. Fonte de verdade

Utilize esta prioridade para entender o projeto:

```text
1. Regras de segurança e guardrails
2. PRD
3. Regras de negócio
4. Arquitetura
5. Banco de dados
6. API
8. Roadmap
9. Agents
10. Código existente
```

Se encontrar conflito entre documentos, não ignore.

Identifique o conflito e utilize a regra mais segura e conservadora.

Quando o conflito afetar uma decisão importante de produto ou arquitetura, informe antes de implementar.

---

# 4. Agents

Selecione o Agent correspondente à tarefa.

### Produto

```text
.agents/product-agent.md
```

Utilizar para:

* requisitos;
* funcionalidades;
* critérios de aceite;
* regras de negócio;
* escopo do produto.

### Backend

```text
.agents/backend-agent.md
```

Utilizar para:

* NestJS;
* Controllers;
* Services;
* DTOs;
* APIs;
* autenticação;
* autorização;
* regras de backend.

### Database

```text
.agents/database-agent.md
```

Utilizar para:

* Prisma;
* PostgreSQL;
* schema;
* migrations;
* relacionamentos;
* índices.


# 5. Guardrails

Os guardrails são obrigatórios.

Consulte os arquivos aplicáveis em:

```text
.guardrails/
```

Principais:

```text
.guardrails/general.md
.guardrails/backend.md
.guardrails/database.md
.guardrails/security.md
.guardrails/health-content.md
```

Não trate guardrails como sugestões.

Se uma implementação violar um guardrail, não implemente daquela maneira.

Procure uma alternativa compatível.

---

# 6. Stack

O backend utiliza:

```text
Node.js
NestJS
TypeScript
Prisma
PostgreSQL
JWT
Jest
Swagger
```

Não introduza tecnologias alternativas sem necessidade ou autorização explícita.

---

# 7. Antes de implementar

Para cada tarefa:

```text
1. Entender a solicitação
2. Identificar o módulo afetado
3. Consultar documentação relevante
4. Consultar Agent relevante
5. Consultar Guardrails relevantes
6. Verificar código existente
7. Planejar a alteração
8. Implementar
10. Executar validações
11. Revisar a alteração
```

---

# 8. Não inventar requisitos

Não invente:

* regras de negócio;
* endpoints;
* tabelas;
* campos;
* permissões;
* comportamentos;
* funcionalidades.

Se algo importante não estiver definido, identifique a lacuna.

Para decisões pequenas e não críticas, escolha a solução mais simples e consistente com o projeto.

---

# 9. Respeitar o Roadmap

Consulte:

```text
docs/ROADMAP.md
```

Não implementar funcionalidades futuras sem solicitação explícita.

O MVP deve permanecer simples.

Não antecipar complexidade de:

* IA;
* pagamentos;
* comunidade;
* gamificação;
* aplicativo mobile;
* integrações externas;

quando essas funcionalidades ainda estiverem fora do escopo atual.

---

# 10. Reutilizar o projeto existente

Antes de criar algo novo:

* procure módulos existentes;
* procure Services existentes;
* procure DTOs existentes;
* procure Guards existentes;
* procure Pipes existentes;
* procure Exceptions existentes;
* procure padrões já utilizados;
* procure migrations relacionadas.

Prefira reutilizar e manter consistência.

Não crie uma nova abordagem se o projeto já possuir uma solução equivalente.

---

# 11. Alterações mínimas

Faça alterações focadas na tarefa.

Não:

* refatore arquivos não relacionados;
* altere arquitetura sem necessidade;
* adicione dependências sem necessidade;
* crie abstrações prematuras;
* altere contratos existentes sem justificativa.

---

# 12. Segurança

Toda funcionalidade deve respeitar:

```text
docs/SECURITY.md
.guardrails/security.md
```

Considere o frontend não confiável.

Toda validação importante deve ocorrer no backend.

Nunca:

* exponha secrets;
* armazene senha em texto puro;
* registre senha;
* registre JWT;
* confie em permissões vindas do frontend;
* exponha stack traces;
* exponha informações internas do banco.

---

# 13. Saúde e conteúdo

Para funcionalidades relacionadas a:

* emagrecimento;
* alimentação;
* exercícios;
* peso;
* dores;
* articulações;
* metabolismo;
* saúde;

consulte obrigatoriamente:

```text
.guardrails/health-content.md
```

O produto não deve criar promessas médicas ou resultados garantidos sem base adequada.

---

# 14. Banco de dados

Para qualquer alteração de persistência:

```text
docs/DATABASE.md
.agents/database-agent.md
.guardrails/database.md
```

Banco oficial:

```text
PostgreSQL
```

ORM oficial:

```text
Prisma
```

Alterações estruturais devem utilizar migrations.

---

# 15. Backend

Para alterações no backend:

```text
docs/ARCHITECTURE.md
docs/API.md
docs/BUSINESS_RULES.md
.agents/backend-agent.md
.guardrails/backend.md
```

Seguir o fluxo:

```text
Controller
    ↓
Service
    ↓
Data Access
    ↓
Prisma
    ↓
PostgreSQL
```

Controllers não devem conter regras de negócio ou acesso direto ao Prisma.

---


# 17. Validação antes de finalizar

Quando aplicável, executar:

```bash
npm run lint
npm run build
```


# 18. Definition of Done

Uma tarefa só deve ser considerada concluída quando:

```text
[ ] Requisito implementado
[ ] Regras de negócio respeitadas
[ ] Arquitetura respeitada
[ ] Guardrails respeitados
[ ] Segurança validada
[ ] Lint passando
[ ] Build passando
[ ] Swagger atualizado quando necessário
[ ] Documentação atualizada quando necessário
```

---

# 19. Resposta após implementação

Ao finalizar uma tarefa, responda de forma objetiva:

```text
## Implementado

- item 1
- item 2

## Arquivos alterados

- arquivo 1
- arquivo 2

## Validação

Lint: PASS/FAIL
Build: PASS/FAIL

## Documentação

- arquivos atualizados

## Pendências

- nenhuma
```

Não esconda erros ou validações que falharam.

---

# 20. Regra final

O objetivo não é apenas fazer o código funcionar.

O código deve ser:

* simples;
* seguro;
* sustentável;
* consistente;
* alinhado à documentação.

Quando houver várias soluções possíveis, prefira:

> A solução mais simples que atende ao requisito sem violar a arquitetura, segurança ou os guardrails do Método Sakura.

Sempre consulte os arquivos do projeto antes de tomar decisões importantes.
