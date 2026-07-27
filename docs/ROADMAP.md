# 🗺️ Roadmap do Produto

> Método Sakura  
>
> Versão: 1.0  
>
> Documento oficial de evolução do produto.

---

# Objetivo

Este documento define a evolução planejada do Método Sakura.

O roadmap serve para:

- organizar prioridades;
- evitar desenvolvimento prematuro;
- alinhar produto e tecnologia;
- orientar decisões futuras.

---

# Estratégia

O desenvolvimento será dividido em fases.

Prioridade:

1. Validar produto
2. Entregar valor ao usuário
3. Medir utilização
4. Evoluir funcionalidades
5. Escalar plataforma

---

# Fase 0 — Fundação

## Objetivo

Criar a base técnica do sistema.

---

## Entregas

### Backend

- [x] Configuração NestJS
- [x] Configuração TypeScript
- [x] Prisma ORM
- [x] PostgreSQL
- [x] Docker
- [x] Estrutura modular
- [x] Autenticação JWT
- [x] Sistema de permissões

---

### Documentação

- [x] PRD
- [x] Architecture
- [x] Database
- [x] API
- [x] Business Rules
- [x] Security
- [x] Testing
- [x] Deployment

---

# Fase 1 — MVP

## Objetivo

Disponibilizar a primeira versão funcional para usuários.

---

# Módulo de Autenticação

Status:

🚧 Desenvolvimento

---

Funcionalidades:

- Cadastro
- Login
- JWT
- Controle de acesso
- Perfil do usuário

---

# Módulo Usuário

Funcionalidades:

- Visualizar perfil
- Editar informações básicas
- Alterar senha

---

# Módulo Quiz

Funcionalidades:

- Questionário inicial
- Captura de informações pessoais
- Definição de objetivo
- Definição de nível de atividade

---

# Módulo Plano Personalizado

Funcionalidades:

- Criar plano após Quiz
- Associar plano ao usuário
- Exibir plano atual

---

# Dashboard

Funcionalidades:

- Resumo do progresso
- Próxima atividade
- Peso atual
- Evolução

---

# Área de Conteúdo

Funcionalidades:

- Módulos
- Aulas
- Exercícios
- Receitas
- Bônus

---

# Progresso

Funcionalidades:

- Marcar aula concluída
- Histórico de conclusão
- Percentual realizado

---

# Controle de Peso

Funcionalidades:

- Registrar peso
- Visualizar histórico

---

# FAQ

Funcionalidades:

- Perguntas frequentes
- Respostas

---

# Painel Administrativo Básico

Funcionalidades:

- Login administrador
- Criar conteúdo
- Editar conteúdo
- Publicar conteúdo

---

# Critério de conclusão do MVP

O MVP estará pronto quando:

- Usuário conseguir criar conta;
- Usuário conseguir responder o Quiz;
- Sistema gerar um plano;
- Usuário acessar conteúdos;
- Usuário acompanhar progresso;
- Administrador conseguir gerenciar conteúdos.

---

# Fase 2 — Melhorias de Produto

## Objetivo

Aumentar retenção e experiência.

---

## Funcionalidades

### Quiz Dinâmico

Permitir:

- criar perguntas pelo painel;
- alterar perguntas sem código;
- criar diferentes jornadas.

---

### Cronograma de 21 Dias

Implementar:

- dia atual;
- atividades diárias;
- desbloqueio progressivo;
- acompanhamento da jornada.

---

### Notificações

Adicionar:

- lembretes;
- avisos;
- motivação diária.

---

### Melhorias Dashboard

Adicionar:

- gráficos;
- evolução de peso;
- metas;
- conquistas.

---

### Perfil Avançado

Adicionar:

- preferências alimentares;
- limitações físicas;
- histórico.

---

# Fase 3 — Monetização

## Objetivo

Transformar plataforma em produto comercial.

---

## Funcionalidades

### Pagamentos

Adicionar:

- assinatura;
- planos;
- cobrança recorrente.

Possíveis integrações:

- Stripe
- Mercado Pago
- Hotmart

---

### Controle de Assinatura

Permitir:

- plano ativo;
- cancelamento;
- renovação;
- histórico financeiro.

---

# Fase 4 — Inteligência Artificial

## Objetivo

Criar personalização avançada.

---

## Funcionalidades

### Assistente IA

Possibilitar:

- tirar dúvidas;
- sugerir receitas;
- recomendar exercícios;
- acompanhar evolução.

---

### Plano Inteligente

IA analisando:

- peso;
- progresso;
- dificuldades;
- objetivos.

---

# Fase 5 — Aplicativo Mobile

## Objetivo

Expandir experiência.

---

Tecnologias possíveis:

- Flutter
- React Native

---

Funcionalidades:

- login;
- dashboard;
- vídeos;
- notificações;
- progresso;
- câmera;
- integração com dispositivos.

---

# Fase 6 — Comunidade

## Objetivo

Aumentar engajamento.

---

Funcionalidades:

- grupos;
- desafios;
- comentários;
- ranking;
- acompanhamento coletivo.

---

# Fase 7 — Ecossistema

## Objetivo

Criar uma plataforma completa de saúde.

---

Possíveis módulos:

- nutricionistas;
- personal trainers;
- consultas;
- marketplace;
- parceiros;
- afiliados.

---

# O que NÃO deve ser desenvolvido no MVP

Não implementar inicialmente:

- IA
- pagamentos
- aplicativo mobile
- comunidade
- gamificação
- integração externa
- marketplace
- chatbot

---

# Priorização

Critério utilizado:

## Alta prioridade

Impacta diretamente o usuário.

---

## Média prioridade

Melhora experiência.

---

## Baixa prioridade

Escala futura.

---

# Regra de Desenvolvimento

Antes de iniciar qualquer funcionalidade:

Verificar:

1. Está no roadmap?
2. Está no PRD?
3. Possui regra de negócio?
4. Possui documentação?

Caso contrário:

Não implementar.

---

# Visão de Longo Prazo

O Método Sakura deve evoluir de uma plataforma de emagrecimento para um ecossistema completo de transformação pessoal.

A evolução deve sempre seguir o princípio:

> Pequenas mudanças diárias geram grandes transformações.

---

# Documentos relacionados

- PRD.md
- BUSINESS_RULES.md
- ARCHITECTURE.md
- DATABASE.md
- API.md
- SECURITY.md