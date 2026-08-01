# 📋 Regras de Negócio

> Método Sakura
>
> Versão: 1.0
>
> Este documento define todas as regras de negócio oficiais da plataforma.
>
> Nenhuma funcionalidade deverá ser implementada sem consultar este documento.

---

# Objetivo

Definir o comportamento esperado do sistema.

Toda regra implementada deve estar documentada aqui.

---

# Glossário

| Termo | Significado |
|--------|-------------|
| Usuário | Pessoa cadastrada na plataforma |
| Plano | Programa personalizado gerado após o Quiz |
| Módulo | Grupo de aulas |
| Aula | Conteúdo em vídeo ou texto |
| Exercício | Atividade física recomendada |
| Receita | Conteúdo alimentar |
| Progresso | Evolução do usuário |
| Programa | Jornada completa do Método Sakura |

---

# Usuários

## Cadastro

O usuário poderá criar uma conta informando:

- Nome
- Email
- Senha

Regras:

- Email deve ser único.
- Senha mínima de 8 caracteres.
- Senha será armazenada apenas com hash.
- Nome deve possuir entre 3 e 100 caracteres.

---

## Login

Permitido apenas utilizando:

- Email
- Senha

Regras:

- Usuário bloqueado não pode autenticar.
- Usuário inativo não pode autenticar.
- JWT expira em 1 hora.

---

# Perfil

O usuário poderá alterar:

- Nome
- Foto
- Senha

Não poderá alterar:

- Email (MVP)

---

# Quiz Inicial

O Quiz é obrigatório.

Nenhum usuário poderá acessar conteúdos antes de finalizar o Quiz.

Caso tente acessar qualquer módulo:

Resposta:

```
403 Forbidden
```

---

# Regras do Quiz

Cada usuário poderá possuir apenas um Quiz ativo.

Caso o usuário responda novamente:

- sobrescrever respostas
- recalcular plano

---

# Plano Personalizado

Após finalizar o Quiz:

O sistema deverá gerar automaticamente um plano.

O plano será baseado em:

- idade
- peso
- altura
- objetivo
- nível de atividade
- dores articulares

---

# Atualização do Plano

Sempre que o Quiz for alterado:

- recalcular plano
- atualizar dashboard

---

# Dashboard

O Dashboard será a página inicial após login.

Deverá apresentar:

- progresso
- peso atual
- próximo conteúdo
- aulas concluídas
- dias completados
- receitas recomendadas

---

# Progresso

O progresso será calculado automaticamente.

Fórmula inicial:

```
Aulas concluídas

÷

Total de aulas liberadas

×

100
```

O valor deverá ser inteiro.

---

# Liberação de Conteúdo

No MVP:

Todos os módulos serão liberados imediatamente.

Versão futura:

Liberação diária.

---

# Módulos Padrão (Seed)

O sistema sempre deve possuir, no mínimo, estes 3 módulos publicados (`prisma/seed.ts`):

- **Fundamentos Sakura** (`GENERAL`) — boas-vindas e aquecimento inicial.
- **Treinos Sakura** (`WORKOUT`) — aulas por região do corpo (Core, Glúteos, Pernas/Coxas, Braços, Costas, Corpo todo).
- **Recuperação e Mobilidade** (`RECOVERY`) — aulas por região de dor (Joelhos, Pescoço/Cervical, Lombar, Quadril, Ombros).

Regras:

- os campos `focusArea` das aulas de `WORKOUT`/`RECOVERY` devem corresponder exatamente às regiões do mapa corporal do frontend (`data-region` e `data-pain` em `sakura-html/index.html`);
- o frontend só exibe cards nas prateleiras de treino e recuperação quando existir ao menos um módulo publicado dos tipos `WORKOUT` e `RECOVERY`, respectivamente;
- caso esses módulos sejam removidos ou despublicados, as prateleiras "Escolhidos para você" e "Cuidado recomendado" ficam vazias.

---

# Programa 21 Dias

O sistema sempre deve possuir, no mínimo, 3 treinos publicados (`prisma/seed.ts`), um por semana (`weekNumber` 1, 2 e 3).

Regras:

- cada semana possui **um único treino fixo**, composto por uma lista ordenada de exercícios (`WorkoutExercise`);
- esse mesmo treino se repete em todos os dias daquela semana (dias 1–7 → treino da semana 1, dias 8–14 → semana 2, dias 15–21 → semana 3);
- o "dia atual" do usuário avança **apenas quando o treino do dia é concluído** (`POST /program/complete`), nunca pela data do calendário; se o usuário não treinar, o dia não avança nem retrocede sozinho;
- não é possível pular dias: a conclusão sempre se aplica ao próximo dia esperado (`completedDays + 1`), calculado no servidor;
- ao concluir o dia 21, o programa é considerado finalizado e novas tentativas de conclusão retornam erro;
- não há cálculo de calorias no MVP.

---

# Ordem das Aulas

As aulas deverão ser exibidas pela propriedade:

```
order
```

Nunca pela data de criação.

---

# Conclusão de Aula

Uma aula será considerada concluída quando:

- usuário clicar em "Concluir"

No futuro:

- assistir 90% do vídeo.

---

# Peso

O usuário poderá registrar peso ilimitadas vezes.

Cada registro deverá conter:

- peso
- percentual de gordura (opcional)
- observação (opcional)
- data

---

# Evolução

O Dashboard sempre utilizará:

Último peso registrado.

---

# Receitas

Receitas poderão possuir:

- categoria
- calorias
- ingredientes
- preparo

Uma receita poderá pertencer a diversas categorias.

---

# Exercícios

Cada exercício deverá possuir:

- dificuldade
- duração
- descrição
- vídeo

---

# Bônus

Bônus somente poderão ser visualizados por usuários autenticados.

---

# FAQ

Perguntas serão ordenadas pelo campo:

```
order
```

---

# Administração

Administradores poderão:

- criar módulos
- editar módulos
- excluir módulos
- criar aulas
- editar aulas
- excluir aulas
- publicar conteúdos
- ocultar conteúdos
- cadastrar receitas
- cadastrar exercícios
- cadastrar bônus
- cadastrar FAQ

---

# Publicação

Conteúdos possuem dois estados.

```
DRAFT
```

ou

```
PUBLISHED
```

Usuários comuns nunca visualizarão conteúdos em DRAFT.

---

# Exclusão

Nenhum conteúdo será removido fisicamente.

Utilizar Soft Delete.

---

# Uploads

Tipos permitidos:

- jpg
- jpeg
- png
- webp

Limite:

5 MB

---

# Permissões

## USER

Pode:

- visualizar conteúdos
- responder Quiz
- registrar peso
- concluir aulas
- editar perfil

Não pode:

- administrar sistema

---

## ADMIN

Pode realizar qualquer operação.

---

# Auditoria

Registrar:

- cadastro
- login
- alteração de senha
- alteração de Quiz
- conclusão de aula
- cadastro de peso
- criação de conteúdo
- exclusão de conteúdo

---

# Regras de Exclusão

Usuário não poderá excluir:

- progresso
- plano gerado
- histórico administrativo

---

# Recuperação de Senha

(MVP)

Não implementado.

Versão 1.1.

---

# Primeiro Acesso (Compra)

Quando uma compra é aprovada, o sistema cria automaticamente uma conta usando o e-mail informado no checkout.

Nenhuma senha é enviada por e-mail.

O usuário deve cadastrar sua própria senha através de `POST /auth/first-access`, informando o e-mail da compra e a nova senha.

Regras:

- válido apenas para contas originadas de compra;
- válido apenas enquanto a senha ainda não tiver sido definida pelo usuário;
- após definir a senha, o login passa a ocorrer normalmente com e-mail e senha.

---

# Validações

## Email

Obrigatório.

Formato válido.

Único.

---

## Nome

Obrigatório.

3 a 100 caracteres.

---

## Senha

Obrigatória.

Mínimo:

8 caracteres.

---

## Peso

Maior que:

20 kg

Menor que:

400 kg

---

## Altura

Maior que:

100 cm

Menor que:

250 cm

---

# Mensagens

Sempre utilizar mensagens amigáveis.

Exemplo

```
Cadastro realizado com sucesso.
```

Nunca

```
Operation successful.
```

---

# Estados do Usuário

ACTIVE

Usuário normal.

---

INACTIVE

Conta desativada.

---

BLOCKED

Sem acesso.

---

# Regras de Performance

Dashboard deverá responder em até:

300 ms

Consultas deverão utilizar paginação.

---

# Versionamento

Toda alteração de regra deverá ser documentada neste arquivo antes da implementação.

---

# Futuras Regras

Versão 2

- Gamificação
- Ranking
- Desafios
- Comunidade
- IA
- Push Notification
- Assinaturas

---

# Critérios Gerais

Toda regra implementada deverá obedecer:

- PRD
- ARCHITECTURE
- DATABASE
- SECURITY

Em caso de conflito:

Este documento possui prioridade sobre implementações existentes.