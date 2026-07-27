# 🌸 PRD — Método Sakura

> **Product Requirements Document**
>
> Versão: 1.0.0
>
> Status: MVP
>
> Última atualização: Julho de 2026

---

# 1. Visão Geral

## 1.1 Objetivo

O Método Sakura é uma plataforma digital voltada para pessoas que desejam emagrecer, melhorar sua qualidade de vida e desenvolver hábitos saudáveis através de uma metodologia estruturada.

A plataforma entrega uma experiência personalizada baseada nas respostas de um questionário inicial (Quiz), disponibilizando planos de exercícios, alimentação, acompanhamento de progresso e conteúdos exclusivos.

A proposta do produto é unir simplicidade, personalização e consistência para que o usuário consiga manter sua evolução ao longo do tempo.

---

## 1.2 Missão

Ajudar pessoas a desenvolver hábitos saudáveis através de pequenas mudanças diárias.

---

## 1.3 Visão

Ser uma das maiores plataformas digitais de emagrecimento personalizado da América Latina.

---

## 1.4 Valores

- Simplicidade
- Evolução contínua
- Saúde em primeiro lugar
- Personalização
- Transparência
- Consistência
- Qualidade

---

# 2. Problema

Hoje grande parte das plataformas de emagrecimento possuem alguns problemas:

- excesso de informação
- treinos complexos
- planos genéricos
- pouca personalização
- abandono nas primeiras semanas
- dificuldade de acompanhar resultados

O Método Sakura busca resolver esses problemas entregando apenas o necessário para cada usuário.

---

# 3. Solução

A plataforma oferecerá:

- Quiz inteligente
- Plano personalizado
- Conteúdos organizados
- Exercícios guiados
- Receitas
- Acompanhamento diário
- Histórico de peso
- Dashboard de evolução
- Área exclusiva para membros

---

# 4. Público-Alvo

## Primário

Pessoas entre 25 e 60 anos.

Características:

- desejam emagrecer
- pouco tempo disponível
- iniciantes
- trabalham durante o dia
- preferem exercícios em casa

---

## Secundário

Pessoas que:

- possuem dores articulares
- desejam melhorar mobilidade
- querem criar hábitos saudáveis

---

# 5. Personas

## Persona 1

### Ana

Idade

38 anos

Objetivo

Perder peso.

Problemas

- falta de tempo
- sedentarismo
- dores no joelho

Necessidades

- exercícios rápidos
- alimentação simples
- acompanhamento diário

---

## Persona 2

### Carlos

Idade

46 anos.

Objetivo

Melhorar condicionamento.

Problemas

- excesso de peso
- alimentação ruim
- falta de disciplina

---

## Persona 3

### Fernanda

Idade

31 anos.

Objetivo

Retomar hábitos saudáveis após gravidez.

Necessidades

- treinos leves
- receitas práticas
- acompanhamento constante

---

# 6. Objetivos do Produto

## Objetivos de Negócio

- aumentar retenção
- aumentar engajamento
- aumentar conclusão do programa
- facilitar futuras assinaturas
- permitir expansão para aplicativo

---

## Objetivos Técnicos

O sistema deverá ser:

- escalável
- seguro
- modular
- documentado
- testável
- desacoplado

---

# 7. Escopo do MVP

## Incluído

- Cadastro
- Login
- Recuperação de perfil
- Quiz inicial
- Plano personalizado
- Dashboard
- Área de membros
- Módulos
- Aulas
- Exercícios
- Receitas
- Bônus
- FAQ
- Histórico de peso
- Marcação de progresso
- Painel Administrativo
- Upload de conteúdos
- Swagger

---

## Fora do MVP

- Aplicativo Mobile
- IA para recomendações
- Chat
- Comunidade
- Gamificação
- Notificações Push
- Integração com smartwatch
- Pagamentos
- Área de afiliados
- Lives
- Fórum

---

# 8. Fluxo Principal

```text
Landing Page

↓

Cadastro

↓

Login

↓

Quiz

↓

Plano Personalizado

↓

Dashboard

↓

Consumir Conteúdo

↓

Registrar Peso

↓

Marcar Progresso

↓

Finalizar Programa

```

---

# 9. Funcionalidades

O Método Sakura será dividido nos seguintes módulos.

## Módulo de Autenticação

Responsável por:

- cadastro
- login
- autenticação
- autorização

---

## Módulo do Usuário

Responsável por:

- perfil
- edição
- configurações

---

## Módulo do Quiz

Responsável por coletar todas as informações necessárias para gerar um plano personalizado.

---

## Módulo do Plano

Responsável por disponibilizar o plano recomendado para o usuário.

---

## Dashboard

Responsável por centralizar toda a experiência do usuário.

---

## Conteúdos

Organização das aulas.

---

## Receitas

Catálogo de receitas.

---

## Exercícios

Biblioteca de exercícios.

---

## Histórico de Peso

Controle da evolução.

---

## FAQ

Perguntas frequentes.

---

## Painel Administrativo

Gerenciamento de todo conteúdo.

---

# 10. Requisitos Funcionais

## RF-001

O sistema deverá permitir cadastro de usuários.

---

## RF-002

O sistema deverá permitir login utilizando e-mail e senha.

---

## RF-003

O sistema deverá gerar JWT após autenticação.

---

## RF-004

O usuário deverá responder o Quiz antes de acessar os conteúdos.

---

## RF-005

O sistema deverá gerar um plano personalizado baseado nas respostas do Quiz.

---

## RF-006

O usuário poderá registrar seu peso sempre que desejar.

---

## RF-007

O sistema deverá calcular automaticamente o percentual de progresso.

---

## RF-008

O usuário poderá concluir aulas.

---

## RF-009

Administradores poderão criar novos módulos.

---

## RF-010

Administradores poderão editar conteúdos.

---

## RF-011

Administradores poderão publicar ou ocultar conteúdos.

---

## RF-012

Administradores poderão cadastrar bônus.

---

## RF-013

O sistema deverá possuir FAQ.

---

## RF-014

O usuário poderá visualizar seu histórico.

---

## RF-015

Todo conteúdo deverá possuir ordem de exibição.

---

# 11. Requisitos Não Funcionais

- API REST
- Tempo médio de resposta inferior a 300 ms para consultas simples
- PostgreSQL como banco oficial
- Prisma ORM
- JWT
- Swagger
- Docker
- Testes automatizados
- Código tipado
- Logs estruturados
- Arquitetura modular

---

# 12. Papéis do Sistema

## Usuário

Pode:

- acessar conteúdos
- registrar peso
- concluir aulas
- editar perfil

Não pode:

- alterar conteúdos
- acessar painel administrativo

---

## Administrador

Pode:

- gerenciar usuários
- gerenciar conteúdos
- gerenciar módulos
- gerenciar receitas
- gerenciar exercícios
- gerenciar FAQ
- visualizar métricas

---

# 13. Métricas de Sucesso (KPIs)

- Taxa de conclusão do programa
- Número de usuários ativos
- Retenção em 7 dias
- Retenção em 30 dias
- Média de aulas concluídas
- Média de peso registrado
- Frequência semanal de acesso
- Tempo médio por sessão

---

# 14. Roadmap de Alto Nível

## MVP

- Área de membros
- Dashboard
- Quiz
- Plano personalizado
- Conteúdos
- Receitas
- Exercícios

## V1.1

- Recuperação de senha
- Upload para S3
- Avatar

## V2

- IA
- Aplicativo Mobile
- Pagamentos
- Gamificação
- Comunidade
- Push Notifications

---

# 15. Dependências

- PostgreSQL
- Docker
- Node.js LTS
- NestJS
- Prisma
- JWT
- Swagger

---

# 16. Referências

Este documento deve ser utilizado em conjunto com:

- ARCHITECTURE.md
- DATABASE.md
- API.md
- BUSINESS_RULES.md
- SECURITY.md

Nenhuma funcionalidade deve ser implementada sem consultar este documento.