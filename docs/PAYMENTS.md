# PAYMENTS.md — Método Sakura

## 1. Objetivo

Este documento define as regras e arquitetura da integração de pagamentos do Método Sakura com a Cakto.

A Cakto será responsável pelo processamento financeiro das compras.

O backend do Método Sakura será responsável por:

* identificar o usuário;
* iniciar o processo de pagamento;
* armazenar a relação entre usuário e pedido;
* receber eventos da Cakto;
* atualizar o status interno do pagamento;
* liberar o acesso ao produto após confirmação;
* processar eventos de reembolso;
* processar chargebacks;
* manter histórico das transações.

O Método Sakura **não deve processar dados sensíveis de cartão diretamente**.

---

# 2. Provedor

Provedor oficial:

**Cakto**

Documentação oficial:

`https://docs.cakto.com.br/`

API Base:

`https://api.cakto.com.br/`

A API Cakto utiliza OAuth2 para autenticação.

Fluxo:

```text
Método Sakura
      ↓
client_id + client_secret
      ↓
Cakto OAuth2
      ↓
access_token
      ↓
API Cakto
```

O `client_secret` nunca deve ser exposto ao frontend.

---

# 3. Escopo inicial

A primeira versão da integração deve suportar:

* pagamento único;
* Pix;
* cartão de crédito;
* boleto, caso habilitado no produto;
* criação/identificação do pedido;
* confirmação via webhook;
* atualização de status;
* reembolso;
* chargeback;
* histórico interno de pagamentos.

Não implementar inicialmente:

* assinaturas;
* Pix Automático;
* split;
* afiliados;
* coprodução;
* múltiplos gateways;
* marketplace;
* pagamentos recorrentes.

Essas funcionalidades podem ser adicionadas futuramente.

---

# 4. Produto

O produto vendido será o:

```text
Método Sakura
```

A Cakto deverá possuir um produto correspondente ao Método Sakura.

A integração deverá trabalhar com o identificador do produto/oferta existente na Cakto.

Não criar um novo produto na Cakto a cada compra.

---

# 5. Oferta

A Cakto possui o conceito de `Offer`.

Uma oferta pertence a um produto e define informações como:

* nome;
* preço;
* tipo;
* quantidade;
* recorrência, quando aplicável;
* condições comerciais.

Para o MVP:

```text
type = unique
```

Isso representa uma venda única.

A oferta será configurada na Cakto e seu identificador será armazenado nas configurações do sistema.

---

# 6. Autenticação da Cakto

A integração deve utilizar OAuth2.

Credenciais necessárias:

```text
CAKTO_CLIENT_ID
CAKTO_CLIENT_SECRET
```

O backend deverá solicitar um access token através de:

```http
POST /public_api/token/
```

Content-Type:

```text
application/x-www-form-urlencoded
```

Body:

```text
client_id=<client_id>
client_secret=<client_secret>
```

Resposta esperada:

```json
{
  "access_token": "...",
  "expires_in": 36000,
  "token_type": "Bearer",
  "scope": "read write products offers orders"
}
```

A Cakto informa que o token possui validade limitada e deve ser solicitado novamente após expiração. Não assumir a existência de refresh token funcional sem confirmação na documentação atual.

---

# 7. Armazenamento das credenciais

Nunca armazenar:

```text
client_secret
access_token
```

no banco de dados da aplicação sem necessidade.

Nunca colocar credenciais:

* no frontend;
* no Git;
* em código-fonte;
* em logs;
* em responses HTTP.

Utilizar variáveis de ambiente:

```env
CAKTO_BASE_URL=https://api.cakto.com.br
CAKTO_CLIENT_ID=
CAKTO_CLIENT_SECRET=
CAKTO_PRODUCT_ID=
CAKTO_OFFER_ID=
```

O `.env` deve permanecer no `.gitignore`.

Criar apenas:

```text
.env.example
```

no repositório.

---

# 8. Arquitetura

A integração deve ficar isolada em um módulo próprio:

```text
src/
└── modules/
    └── payments/
        ├── payments.module.ts
        ├── payments.controller.ts
        ├── payments.service.ts
        ├── payments.repository.ts
        ├── cakto/
        │   ├── cakto.client.ts
        │   ├── cakto.auth.ts
        │   ├── cakto.types.ts
        │   └── cakto.mapper.ts
        ├── dto/
        ├── enums/
        └── webhooks/
            ├── cakto-webhook.controller.ts
            └── cakto-webhook.service.ts
```

A integração com a Cakto não deve ficar espalhada por outros módulos.

---

# 9. Responsabilidades

## PaymentsController

Responsável por:

* endpoints internos relacionados a pagamentos;
* validação dos DTOs;
* autenticação do usuário;
* chamada do PaymentsService.

Não deve acessar a Cakto diretamente.

---

## PaymentsService

Responsável por:

* regras de negócio;
* criação do pagamento interno;
* associação com usuário;
* associação com produto/oferta;
* comunicação com CaktoClient;
* atualização de status;
* liberação de acesso.

---

## CaktoClient

Responsável exclusivamente pela comunicação HTTP com a Cakto.

Deve encapsular:

* autenticação;
* obtenção de token;
* requests;
* headers;
* tratamento de erros da Cakto;
* chamadas aos endpoints necessários.

Nenhum Controller deve chamar a Cakto diretamente.

---

## CaktoWebhookService

Responsável por:

* receber eventos;
* validar evento;
* identificar pedido;
* aplicar transição de status;
* evitar processamento duplicado;
* liberar ou revogar acesso quando aplicável.

---

# 10. Fluxo de compra

Fluxo esperado:

```text
Usuário
   ↓
Frontend
   ↓
Backend Método Sakura
   ↓
Criação/identificação do pagamento
   ↓
Cakto
   ↓
Checkout
   ↓
Cliente realiza pagamento
   ↓
Cakto processa pagamento
   ↓
Cakto Webhook
   ↓
Backend Método Sakura
   ↓
Atualiza Payment
   ↓
Libera acesso
```

O frontend nunca deve decidir sozinho se o pagamento foi aprovado.

---

# 11. Regra fundamental de confirmação

O Método Sakura **não deve liberar o acesso ao produto simplesmente porque o usuário retornou do checkout ou informou que pagou**.

A confirmação deve ocorrer através de uma fonte confiável da Cakto.

Preferencialmente:

```text
Cakto Webhook
```

Como validação adicional, o backend pode consultar o pedido na Cakto quando necessário.

A API Cakto permite consultar um pedido específico através de:

```http
GET /public_api/orders/{id}/
```

e também listar pedidos com filtros por status, produto, cliente, `refId`, método de pagamento e outros campos.

---

# 12. Status interno

O Método Sakura deve possuir status próprios.

Não utilizar diretamente os status da Cakto em toda a aplicação.

Sugestão:

```text
PENDING
PAID
FAILED
REFUNDED
CHARGEBACK
CANCELED
```

O status externo da Cakto deve ser mapeado para o status interno.

Exemplo:

```text
Cakto
   ↓
Mapper
   ↓
PaymentStatus interno
```

---

# 13. Estados

## PENDING

Pagamento criado, porém ainda não confirmado.

O usuário não possui acesso ao conteúdo pago.

---

## PAID

Pagamento confirmado.

O usuário pode receber acesso ao produto.

---

## FAILED

Pagamento recusado ou falhou.

O usuário não deve receber acesso.

---

## REFUNDED

Pagamento reembolsado.

O acesso ao conteúdo pago deve ser revogado conforme as regras do produto.

---

## CHARGEBACK

Pagamento sofreu chargeback.

O acesso ao produto deve ser revogado conforme as regras do produto.

---

## CANCELED

Pedido cancelado.

O usuário não deve receber acesso.

---

# 14. Webhooks

O webhook da Cakto será o principal mecanismo de sincronização de eventos de pagamento.

Endpoint interno sugerido:

```http
POST /api/v1/payments/webhooks/cakto
```

Esse endpoint não deve utilizar o JWT normal dos usuários.

A autenticação do webhook deve utilizar o mecanismo disponibilizado pela Cakto e/ou um segredo específico da integração.

---

# 15. Eventos relevantes

A Cakto documenta eventos como:

```text
purchase_approved
purchase_refused
pix_gerado
boleto_gerado
chargeback
refund
subscription_created
subscription_canceled
subscription_renewed
subscription_renewal_refused
```

Para o MVP, utilizar principalmente:

```text
purchase_approved
purchase_refused
pix_gerado
chargeback
refund
```

Os eventos de assinatura ficam fora do escopo inicial.

---

# 16. Compra aprovada

Evento:

```text
purchase_approved
```

Fluxo:

```text
Webhook
   ↓
Validar evento
   ↓
Identificar pedido
   ↓
Localizar Payment
   ↓
Atualizar Payment → PAID
   ↓
Liberar acesso
```

A operação deve ser idempotente.

Se o mesmo evento for recebido duas vezes:

```text
1º evento → processa
2º evento → ignora/reconhece
```

Nunca criar dois acessos ou dois registros de pagamento por causa de um evento duplicado.

---

# 17. Compra recusada

Evento:

```text
purchase_refused
```

Fluxo:

```text
Webhook
   ↓
Localizar Payment
   ↓
Atualizar → FAILED
```

Não liberar acesso.

---

# 18. Pix gerado

Evento:

```text
pix_gerado
```

Fluxo:

```text
Webhook
   ↓
Localizar Payment
   ↓
Manter → PENDING
```

O evento de Pix gerado não significa que o pagamento foi concluído.

Somente um evento de confirmação deverá liberar o acesso.

---

# 19. Reembolso

Evento:

```text
refund
```

Fluxo:

```text
Webhook
   ↓
Localizar Payment
   ↓
Atualizar → REFUNDED
   ↓
Revogar acesso
```

O acesso deve ser revogado conforme as regras definidas para o produto.

---

# 20. Chargeback

Evento:

```text
chargeback
```

Fluxo:

```text
Webhook
   ↓
Localizar Payment
   ↓
Atualizar → CHARGEBACK
   ↓
Revogar acesso
```

Registrar o evento para auditoria.

---

# 21. Idempotência

Webhooks devem ser tratados de forma idempotente.

O sistema não pode executar duas vezes a mesma transação devido à duplicidade de eventos.

Deve existir uma forma de identificar eventos processados.

Quando o payload da Cakto disponibilizar um identificador único de evento, armazená-lo.

Exemplo:

```text
externalEventId
```

Criar uma constraint UNIQUE.

---

# 21.1 Primeiro acesso do comprador

Quando o webhook `purchase_approved` cria um novo usuário a partir do e-mail do checkout, nenhuma senha é gerada para envio por e-mail.

O usuário criado permanece com `mustChangePassword = true` até definir sua própria senha através de:

```http
POST /auth/first-access
```

Esse endpoint é documentado em `docs/API.md` e implementado no módulo `auth`, não no módulo `payments`.

---

# 22. Payment

O banco deve possuir uma entidade própria para pagamentos.

Modelo conceitual:

```text
User
  │
  │ 1:N
  ↓
Payment
```

Payment deve possuir, no mínimo, conceito equivalente a:

```text
id
userId
externalOrderId
externalReferenceId
productId
offerId
amount
status
paymentMethod
paidAt
refundedAt
createdAt
updatedAt
```

Os nomes finais devem seguir o padrão definido em:

```text
docs/DATABASE.md
```

---

# 23. Identificador externo

Nunca utilizar somente o ID interno do Método Sakura para identificar o pagamento na Cakto.

Armazenar os identificadores externos relevantes.

Exemplo:

```text
externalOrderId
externalReferenceId
```

Isso permitirá:

* consultar o pedido;
* reconciliar pagamentos;
* investigar problemas;
* processar webhooks;
* identificar transações.

---

# 24. Valor do pagamento

O valor recebido da Cakto deve ser tratado como informação financeira.

Não utilizar `float` para representar valores monetários no banco.

Preferir:

```text
Decimal
```

No Prisma/PostgreSQL.

O valor do pagamento deve ser registrado conforme efetivamente processado.

Não confiar no valor enviado pelo frontend.

---

# 25. Usuário x Pagamento

O frontend nunca deve definir:

```text
userId
```

para uma compra autenticada.

O backend deve obter o usuário através do contexto de autenticação.

Fluxo:

```text
JWT
 ↓
Authenticated User
 ↓
Payment
```

---

# 26. Produto x Pagamento

O backend deve determinar qual produto/oferta está sendo vendido.

Não aceitar preço arbitrário do frontend.

### Não fazer

```json
{
  "price": 9.90
}
```

e confiar nesse valor.

### Fazer

```text
Frontend
   ↓
product/offer identifier
   ↓
Backend
   ↓
Configuração oficial
   ↓
Cakto
```

O preço deve ser determinado pela configuração do produto/oferta.

---

# 27. Cakto Client

O `CaktoClient` deve:

1. obter access token;
2. armazenar temporariamente o token em memória;
3. verificar expiração;
4. solicitar novo token quando necessário;
5. realizar requests autenticadas;
6. tratar erros HTTP;
7. não expor credenciais.

Headers:

```http
Authorization: Bearer {access_token}
Content-Type: application/json
```

---

# 28. Timeout

Toda requisição HTTP para a Cakto deve possuir timeout.

Nunca permitir que uma requisição externa fique indefinidamente pendurada.

O valor do timeout deve ser configurável.

---

# 29. Erros da Cakto

Erros da Cakto não devem ser retornados diretamente ao usuário.

Converter erros externos para erros internos apropriados.

Exemplo:

```text
Cakto 401
    ↓
CaktoClient
    ↓
Internal Error
    ↓
PaymentsService
```

Não retornar:

```json
{
  "client_secret": "...",
  "access_token": "..."
}
```

ou qualquer informação interna.

---

# 30. Webhook Response

A Cakto informa que o endpoint de webhook deve responder em até 5 segundos para evitar falhas de entrega.

O endpoint deve:

1. validar o mínimo necessário;
2. registrar/processar o evento;
3. responder rapidamente;
4. evitar operações lentas desnecessárias.

Se o processamento precisar ser desacoplado futuramente, poderá ser introduzida uma fila.

Não implementar fila no MVP sem necessidade.

---

# 31. Segurança do Webhook

O endpoint de webhook é público.

Por isso:

* não utilizar JWT de usuário;
* validar autenticidade do webhook;
* validar segredo/credencial fornecido pela Cakto;
* validar payload;
* não confiar em campos enviados sem validação;
* evitar processamento duplicado.

A Cakto documenta um campo `secret` associado à configuração do webhook. O mecanismo exato de validação deve seguir a documentação vigente da Cakto no momento da implementação.

---

# 32. Criação do Webhook

A Cakto permite configurar webhooks pelo painel ou pela API.

Endpoint:

```http
POST /public_api/webhook/
```

O webhook pode ser associado a produtos e eventos específicos.

Para o Método Sakura, configurar inicialmente:

```text
URL:
https://<api-domain>/api/v1/payments/webhooks/cakto
```

Eventos:

```text
purchase_approved
purchase_refused
pix_gerado
refund
chargeback
```

---

# 33. Consulta de Pedido

Quando necessário, o backend pode consultar:

```http
GET /public_api/orders/{id}/
```

Essa consulta deve ser utilizada para:

* reconciliação;
* validação;
* suporte;
* investigação de inconsistências.

Não consultar a Cakto desnecessariamente a cada request do usuário.

---

# 34. Reembolso

A Cakto disponibiliza endpoint para solicitar reembolso:

```http
POST /public_api/orders/{id}/refund/
```

O método requer escopo de escrita em pedidos.

O Método Sakura deverá encapsular essa operação no `CaktoClient`.

Fluxo:

```text
Admin
 ↓
Método Sakura
 ↓
PaymentsService
 ↓
CaktoClient
 ↓
Cakto
 ↓
Refund
 ↓
Webhook refund
 ↓
Payment → REFUNDED
```

O sistema não deve considerar o reembolso definitivamente concluído apenas porque a solicitação foi enviada.

A confirmação deve ser sincronizada com o status/evento da Cakto.

---

# 35. Acesso ao produto

O pagamento não deve ficar diretamente responsável por toda a lógica de acesso.

Fluxo:

```text
Payment
   ↓
Payment PAID
   ↓
Access/Entitlement
   ↓
User possui acesso
```

Recomenda-se separar:

```text
Payment
```

de:

```text
UserAccess
```

Isso permitirá futuramente suportar:

* renovação;
* reembolso;
* expiração;
* múltiplos produtos;
* assinaturas.

---

# 36. Regra de acesso

O usuário só recebe acesso quando:

```text
Payment.status = PAID
```

Não liberar acesso em:

```text
PENDING
FAILED
CANCELED
REFUNDED
CHARGEBACK
```

---

# 37. Histórico

O sistema deve manter histórico suficiente para auditoria.

Não sobrescrever informações importantes de uma transação sem necessidade.

Registrar:

* criação;
* confirmação;
* falha;
* reembolso;
* chargeback.

Quando possível, armazenar o evento externo de forma segura para investigação.

---

# 38. Endpoint interno de pagamento

Sugestão:

```http
POST /api/v1/payments
```

Objetivo:

Iniciar o fluxo de compra.

O endpoint deve:

1. autenticar usuário;
2. identificar produto/oferta;
3. consultar configuração oficial;
4. criar Payment interno;
5. iniciar checkout/pagamento na Cakto;
6. armazenar referência externa;
7. retornar ao frontend somente os dados necessários para continuar o checkout.

---

# 39. Endpoint de consulta

Sugestão:

```http
GET /api/v1/payments/:id
```

Usuário autenticado pode consultar somente seus próprios pagamentos.

ADMIN poderá consultar pagamentos conforme regras de autorização.

Nunca permitir:

```text
USER A
 ↓
GET /payments/PAYMENT-DO-USER-B
```

---

# 40. Endpoint de Webhook

Endpoint:

```http
POST /api/v1/payments/webhooks/cakto
```

Características:

* público;
* não utiliza JWT;
* valida autenticidade;
* valida payload;
* idempotente;
* responde rapidamente.

---

# 41. Endpoint administrativo de reembolso

Se o produto exigir reembolso manual através do Método Sakura:

```http
POST /api/v1/admin/payments/:id/refund
```

Apenas:

```text
ADMIN
```

pode executar.

Fluxo:

```text
ADMIN
 ↓
Método Sakura
 ↓
PaymentsService
 ↓
CaktoClient
 ↓
Cakto
```

---

# 42. Auditoria

Operações administrativas relevantes devem possuir registro.

Exemplo:

```text
ADMIN solicitou reembolso
```

Registrar:

* usuário administrador;
* payment;
* data/hora;
* ação;
* resultado.

---

# 43. Testes

A integração deve possuir testes unitários para:

### CaktoClient

* autenticação;
* token válido;
* token expirado;
* erro 401;
* erro 400;
* timeout;
* resposta inválida.

### PaymentsService

* criação de pagamento;
* pagamento pendente;
* pagamento aprovado;
* pagamento recusado;
* reembolso;
* chargeback.

### Webhook

* evento válido;
* evento inválido;
* evento duplicado;
* compra aprovada;
* compra recusada;
* refund;
* chargeback;
* payment inexistente.

### Segurança

* webhook sem autenticação válida;
* usuário acessando pagamento de outro usuário;
* usuário tentando realizar reembolso administrativo.

---

# 44. Idempotência de negócio

Além da idempotência do webhook, operações financeiras devem ser protegidas contra duplicidade.

Não criar dois pagamentos internos para a mesma operação de compra sem necessidade.

Quando aplicável, utilizar uma chave de idempotência interna.

---

# 45. Reconciliação

O sistema deve permitir futuramente comparar:

```text
Método Sakura
      ↕
Cakto
```

Exemplo:

```text
Payment interno:
PENDING

Cakto:
PAID
```

Nesse caso, o sistema deve possuir mecanismo para detectar e corrigir a divergência.

A reconciliação automática completa pode ser implementada posteriormente.

---

# 46. Não armazenar dados de cartão

O Método Sakura não deve armazenar:

* número do cartão;
* CVV;
* validade;
* senha;
* dados equivalentes de autenticação financeira.

O processamento deve permanecer sob responsabilidade da Cakto.

---

# 47. Ambiente

Devem existir configurações separadas para:

```text
development
test
production
```

Nunca utilizar credenciais de produção em testes.

---

# 48. Variáveis de ambiente

Mínimo esperado:

```env
CAKTO_BASE_URL=https://api.cakto.com.br
CAKTO_CLIENT_ID=
CAKTO_CLIENT_SECRET=
CAKTO_PRODUCT_ID=
CAKTO_OFFER_ID=
CAKTO_WEBHOOK_SECRET=
```

Os nomes finais podem ser ajustados conforme a implementação.

---

# 49. Dependência externa

A Cakto é uma dependência externa.

O sistema não deve assumir que a Cakto estará sempre disponível.

Tratar:

* timeout;
* HTTP 4xx;
* HTTP 5xx;
* indisponibilidade;
* resposta inválida;
* token expirado.

Não derrubar o fluxo inteiro da aplicação por erro não tratado da Cakto.

---

# 50. Regra de ouro

O Método Sakura deve considerar:

> O pagamento só está confirmado quando houver confirmação confiável da Cakto.

Nunca confiar exclusivamente em:

* frontend;
* redirect;
* query parameter;
* botão clicado;
* mensagem enviada pelo usuário.

A fonte de verdade financeira externa é a Cakto.

---

# 51. Definition of Done

A integração de pagamentos será considerada concluída quando:

* [ ] CaktoClient implementado;
* [ ] autenticação OAuth2 implementada;
* [ ] variáveis de ambiente configuradas;
* [ ] Payment model criado;
* [ ] migrations criadas;
* [ ] criação de pagamento implementada;
* [ ] consulta de pagamento implementada;
* [ ] webhook implementado;
* [ ] validação do webhook implementada;
* [ ] idempotência implementada;
* [ ] `purchase_approved` implementado;
* [ ] `purchase_refused` implementado;
* [ ] `pix_gerado` implementado;
* [ ] `refund` implementado;
* [ ] `chargeback` implementado;
* [ ] acesso ao produto condicionado a pagamento confirmado;
* [ ] reembolso administrativo protegido;
* [ ] testes implementados;
* [ ] lint passando;
* [ ] testes passando;
* [ ] build passando;
* [ ] Swagger atualizado;
* [ ] documentação atualizada.

---

# 52. Documentação oficial

A implementação deve sempre consultar a documentação oficial da Cakto antes de assumir detalhes de endpoints, payloads ou autenticação.

Documentação:

https://docs.cakto.com.br/

Introdução:

https://docs.cakto.com.br/introduction

Autenticação:

https://docs.cakto.com.br/authentication

A API documenta OAuth2, produtos, ofertas, pedidos e webhooks.

---

# 53. Princípio final

A integração deve ser:

* simples;
* segura;
* idempotente;
* desacoplada;
* testável;
* preparada para evolução.

Não implementar funcionalidades financeiras que não estejam no escopo do MVP.

Priorizar:

```text
Pagamento
   ↓
Confirmação
   ↓
Acesso
   ↓
Reembolso/Chargeback
```

Antes de adicionar complexidade, verificar se ela é realmente necessária.
