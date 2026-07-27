# Backend Guardrails — Método Sakura

Estas regras são obrigatórias para todo desenvolvimento do backend do Método Sakura.

Este documento deve ser seguido em conjunto com:

* `docs/PRD.md`
* `docs/ARCHITECTURE.md`
* `docs/API.md`
* `docs/BUSINESS_RULES.md`
* `docs/DATABASE.md`
* `docs/SECURITY.md`
* `docs/TESTING.md`
* `.guardrails/general.md`
* `.guardrails/security.md`

---

# 1. Stack Oficial

O backend deve utilizar:

* Node.js
* NestJS
* TypeScript
* Prisma
* PostgreSQL
* JWT
* Jest
* Swagger

Não adicionar outra tecnologia ou framework sem necessidade ou decisão explícita.

---

# 2. Arquitetura

Seguir obrigatoriamente a arquitetura definida em:

`docs/ARCHITECTURE.md`

Fluxo padrão:

```text
HTTP Request
     ↓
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

Não pular camadas sem justificativa técnica.

---

# 3. Controllers

Controllers são responsáveis somente por:

* receber requisições;
* validar DTOs;
* extrair parâmetros;
* chamar Services;
* retornar respostas HTTP.

## PROIBIDO

Controllers não podem:

* acessar Prisma;
* executar queries;
* conter regras de negócio;
* realizar cálculos complexos;
* manipular diretamente o banco;
* implementar autenticação manual;
* conter lógica extensa.

### Evitar

```typescript
@Get(':id')
async findOne(@Param('id') id: string) {
  return this.prisma.user.findUnique({
    where: { id },
  });
}
```

### Preferir

```typescript
@Get(':id')
async findOne(@Param('id') id: string) {
  return this.usersService.findById(id);
}
```

---

# 4. Services

Services são responsáveis pelas regras de negócio.

Devem:

* validar regras;
* coordenar operações;
* utilizar Data Access;
* chamar outros Services quando necessário;
* lançar Exceptions apropriadas.

Não devem:

* acessar objetos HTTP diretamente;
* utilizar `Request` ou `Response`;
* depender de detalhes do Controller;
* retornar respostas HTTP diretamente.

---

# 5. Data Access

O acesso ao banco deve ficar isolado da camada HTTP.

Utilizar Prisma para persistência.

O Controller nunca deve acessar Prisma diretamente.

Evitar criar abstrações desnecessárias apenas para encapsular chamadas simples do Prisma.

Quando Repository ou outro padrão de Data Access for utilizado, seguir o padrão definido em:

`docs/ARCHITECTURE.md`

---

# 6. DTOs

Todo input externo deve possuir DTO.

Utilizar:

* `class-validator`;
* `class-transformer`;
* decorators do Swagger quando aplicável.

Exemplo:

```typescript
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

Nunca utilizar `any` como payload de API.

---

# 7. Validação

Toda entrada externa deve ser considerada não confiável.

Validar:

* body;
* params;
* query;
* headers quando necessário;
* uploads;
* IDs;
* filtros;
* paginação.

A validação deve ocorrer no backend mesmo que o frontend já valide os dados.

---

# 8. ValidationPipe

O projeto deve possuir validação global.

Configuração esperada:

```typescript
new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
});
```

Não confiar em campos enviados pelo cliente que não façam parte do DTO.

---

# 9. Exceptions

Utilizar Exceptions nativas do NestJS.

Preferir:

* `BadRequestException`
* `UnauthorizedException`
* `ForbiddenException`
* `NotFoundException`
* `ConflictException`
* `UnprocessableEntityException`

Não lançar `Error` genérico para representar erros HTTP.

---

# 10. Tratamento de Erros

Nunca expor informações internas da aplicação.

Não retornar:

* stack trace;
* SQL;
* Prisma errors diretamente;
* secrets;
* detalhes internos da infraestrutura;
* informações sensíveis.

O usuário deve receber uma mensagem adequada ao contexto.

---

# 11. Autenticação

A autenticação deve utilizar:

* JWT;
* `AuthGuard`;
* estratégia Passport quando aplicável.

Não implementar autenticação manual em cada Controller.

---

# 12. Autorização

Utilizar RBAC.

Roles oficiais:

```text
USER
ADMIN
```

Rotas administrativas devem validar a role no backend.

Nunca confiar em:

```typescript
role
```

enviada pelo frontend.

---

# 13. Senhas

Senhas devem:

* ser armazenadas utilizando hash;
* utilizar bcrypt;
* nunca ser retornadas pela API;
* nunca aparecer em logs;
* nunca ser armazenadas em texto puro.

Nunca comparar senhas diretamente.

Utilizar:

```typescript
bcrypt.compare()
```

---

# 14. JWT

Nunca:

* colocar JWT secret no código;
* colocar JWT secret no Git;
* registrar JWT em logs;
* retornar JWT em mensagens de erro;
* confiar em informações do token sem validação.

Configurações devem vir do `ConfigService`.

---

# 15. Environment Variables

Não utilizar `process.env` espalhado pelo código.

### Evitar

```typescript
const secret = process.env.JWT_SECRET;
```

### Preferir

```typescript
constructor(
  private readonly configService: ConfigService,
) {}

const secret = this.configService.get<string>('JWT_SECRET');
```

Segredos devem existir somente através de variáveis de ambiente ou mecanismos seguros de configuração.

---

# 16. Prisma

Prisma é o ORM oficial.

Não utilizar outro ORM sem decisão explícita.

O Prisma não deve ser utilizado diretamente nos Controllers.

Evitar:

* queries desnecessárias;
* N+1;
* `include` excessivo;
* carregamento de dados que não serão utilizados.

Sempre que possível, retornar somente os campos necessários.

---

# 17. API REST

As APIs devem seguir o padrão REST definido em:

`docs/API.md`

Utilizar:

```text
/api/v1
```

Antes de criar um novo endpoint:

1. consultar `docs/API.md`;
2. verificar se o endpoint já existe;
3. verificar se pode reutilizar um endpoint existente;
4. somente então criar o novo endpoint.

Não criar endpoints duplicados.

---

# 18. HTTP Status Codes

Utilizar códigos HTTP adequados:

```text
200 OK
201 Created
204 No Content
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error
```

Não retornar `200` para operações que claramente representam erros.

---

# 19. Responses

As respostas da API devem seguir o padrão definido em:

`docs/API.md`

Não retornar estruturas diferentes para endpoints semelhantes sem justificativa.

Nunca retornar diretamente objetos contendo informações internas do banco.

---

# 20. Paginação

Listagens que possam crescer devem possuir paginação.

Padrão:

```text
?page=1&limit=20
```

Validar:

* `page`;
* `limit`.

Definir limites máximos para evitar consultas excessivamente grandes.

---

# 21. Filtros

Filtros devem ser:

* validados;
* tipados;
* documentados;
* aplicados no backend.

Nunca montar queries através de concatenação de strings fornecidas pelo usuário.

---

# 22. Logs

Nunca utilizar:

```typescript
console.log()
```

Utilizar o Logger do NestJS.

Exemplo:

```typescript
private readonly logger = new Logger(UsersService.name);
```

Nunca registrar:

* senha;
* JWT;
* refresh token;
* secrets;
* dados sensíveis desnecessários.

---

# 23. Configuração

Configurações devem ser centralizadas.

Utilizar:

```text
ConfigModule
ConfigService
```

Não espalhar configurações pelo código.

---

# 24. Swagger

Todo endpoint público da API deve possuir documentação Swagger adequada.

Quando aplicável, documentar:

* `ApiTags`
* `ApiOperation`
* `ApiResponse`
* `ApiBody`
* `ApiParam`
* `ApiQuery`
* `ApiBearerAuth`

A documentação deve permanecer sincronizada com o comportamento real da API.

---

# 25. Testes

Toda nova regra de negócio deve possuir testes.

Prioridade:

1. Unit Tests
2. Integration Tests
3. E2E Tests quando necessário

No mínimo, testar:

* cenário de sucesso;
* cenário de erro;
* validações;
* autorização quando aplicável.

Consultar:

`docs/TESTING.md`

---

# 26. TypeScript

Utilizar TypeScript em modo strict.

Evitar:

```typescript
any
```

Não utilizar:

```typescript
// @ts-ignore
```

sem justificativa técnica clara.

Preferir tipos explícitos e seguros.

---

# 27. Complexidade

Evitar:

* métodos gigantes;
* Controllers gigantes;
* Services gigantes;
* condicionais profundamente aninhadas;
* duplicação de código;
* abstrações prematuras.

Quando uma classe começar a possuir responsabilidades demais, avaliar sua divisão.

---

# 28. Dependências

Não adicionar uma biblioteca apenas para resolver um problema simples que o NestJS ou TypeScript já resolvem.

Antes de adicionar uma dependência:

1. verificar se já existe solução no projeto;
2. verificar se é realmente necessária;
3. avaliar manutenção;
4. avaliar segurança;
5. avaliar impacto na aplicação.

---

# 29. Regras de Negócio

Nunca inventar regras de negócio.

Consultar:

`docs/BUSINESS_RULES.md`

Se uma regra necessária não estiver documentada:

1. identificar a ausência;
2. verificar se existe uma regra equivalente;
3. propor uma solução;
4. não assumir comportamento crítico sem justificativa.

---

# 30. Alterações no Banco

Se uma funcionalidade exigir alteração no banco:

1. consultar `docs/DATABASE.md`;
2. alterar `schema.prisma`;
3. criar migration;
4. executar testes;
5. verificar impacto nos dados existentes.

Nunca alterar o banco de produção manualmente.

---

# 31. Segurança

Sempre consultar:

```text
docs/SECURITY.md
.guardrails/security.md
```

O backend deve assumir que:

> Todo dado enviado pelo frontend pode ser malicioso ou incorreto.

Toda regra de segurança deve ser validada no backend.

---

# 32. Alterações Mínimas

Ao corrigir um problema:

* alterar somente o necessário;
* evitar refatorações não relacionadas;
* não modificar contratos existentes sem necessidade;
* preservar comportamento funcional existente.

---

# 33. Feature Development

Ao implementar uma nova feature, seguir:

```text
1. Ler PRD
2. Ler BUSINESS_RULES
3. Ler ARCHITECTURE
4. Ler API
5. Ler DATABASE
6. Ler SECURITY
7. Criar/ajustar DTO
8. Implementar regra de negócio
9. Implementar acesso ao banco
10. Implementar Controller
11. Criar testes
12. Executar lint
13. Executar testes
14. Verificar build
```

---

# 34. Definition of Done

Uma funcionalidade não está pronta apenas porque compila.

Considerar concluída somente quando:

* [ ] requisito implementado;
* [ ] regra de negócio respeitada;
* [ ] validações implementadas;
* [ ] autenticação implementada quando necessária;
* [ ] autorização implementada quando necessária;
* [ ] testes criados;
* [ ] testes passando;
* [ ] lint passando;
* [ ] build passando;
* [ ] Swagger atualizado quando necessário;
* [ ] documentação atualizada quando necessário.

---

# 35. Regra Final

Quando houver duas soluções tecnicamente válidas, preferir a solução que seja:

1. mais simples;
2. mais segura;
3. mais fácil de testar;
4. mais fácil de manter;
5. mais alinhada com a arquitetura existente.

Não adicionar complexidade sem necessidade.
