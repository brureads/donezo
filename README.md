# Donezo

Sistema de gerenciamento de tarefas desenvolvido como projeto final da disciplina de Desenvolvimento de Sistemas do Centro Universitário de Brasília (CEUB).

## Objetivo

O Donezo tem como objetivo facilitar a organização das atividades diárias, permitindo que os usuários gerenciem tarefas, categorias, prioridades, prazos e status de conclusão.

## Equipe

| Integrante | Responsabilidade |
|---|---|
| Bruna Martins Moura | Backend e infraestrutura |
| Mariana | Frontend e integração |
| Damylle Oliveira | Documentação, qualidade, testes e integração contínua |

## Tecnologias utilizadas

- C#
- .NET 10
- ASP.NET Core Web API
- PostgreSQL 17
- Entity Framework Core
- Docker e Docker Compose
- JWT
- PBKDF2 com SHA-256
- Scalar e OpenAPI
- HTML5
- CSS3
- JavaScript
- xUnit
- Git e GitHub
- GitHub Actions

## Funcionalidades

- Cadastro e autenticação de usuários.
- Autenticação baseada em tokens JWT.
- CRUD completo de tarefas.
- CRUD completo de categorias.
- Gerenciamento de prioridades e status.
- Definição de prazos.
- Identificação de tarefas atrasadas.
- Filtragem de tarefas.
- Isolamento das informações entre usuários.
- Tratamento de erros e exceções.
- Documentação interativa da API.

## Arquitetura

O backend utiliza uma arquitetura em camadas baseada nos princípios da Clean Architecture.

```text
donezo/
├── .github/
│   └── workflows/
│       └── tests.yml
├── backend/
│   ├── Donezo.Api/
│   ├── Donezo.Application/
│   ├── Donezo.Domain/
│   ├── Donezo.Infrastructure/
│   ├── Donezo.Tests/
│   └── Donezo.slnx
├── frontend/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Pré-requisitos

- .NET SDK 10
- Docker Desktop
- Docker Compose
- Git
- Entity Framework Core CLI

## Instalação e execução

### 1. Clonar o repositório

```powershell
git clone https://github.com/brureads/donezo.git
cd donezo
```

### 2. Configurar o banco de dados

Crie um arquivo `.env` na raiz do projeto utilizando o `.env.example` como referência.

Defina uma senha local:

```env
POSTGRES_PASSWORD=SUA_SENHA_LOCAL
```

Inicie o container:

```powershell
docker compose up -d
```

### 3. Configurar o backend

```powershell
cd backend
dotnet restore
```

Configure a conexão com o PostgreSQL:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5433;Database=donezo;Username=donezo_user;Password=SUA_SENHA_LOCAL" --project Donezo.Api
```

Utilize a mesma senha definida no arquivo `.env`.

### 4. Configurar a chave JWT

```powershell
$bytes = New-Object byte[] 64
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$jwtKey = [Convert]::ToBase64String($bytes)
dotnet user-secrets set "Jwt:Key" "$jwtKey" --project Donezo.Api
$rng.Dispose()
Remove-Variable jwtKey, bytes, rng
```

### 5. Aplicar as migrations

Caso necessário, instale o Entity Framework CLI:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.0
```

Aplique as migrations:

```powershell
dotnet ef database update --project Donezo.Infrastructure --startup-project Donezo.Api
```

### 6. Executar a API

```powershell
dotnet dev-certs https --trust
dotnet run --project Donezo.Api --launch-profile https
```

Endereço da API:

https://localhost:7085

Documentação interativa:

https://localhost:7085/scalar/v1

## Endpoints

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/auth/register | Cadastrar usuário |
| POST | /api/auth/login | Autenticar usuário |

### Categorias

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/categories | Listar categorias |
| GET | /api/categories/{id} | Consultar categoria |
| POST | /api/categories | Criar categoria |
| PUT | /api/categories/{id} | Atualizar categoria |
| DELETE | /api/categories/{id} | Excluir categoria |

### Tarefas

| Método | Endpoint | Descrição |
|---|---|---|
| GET | /api/tasks | Listar tarefas |
| GET | /api/tasks/{id} | Consultar tarefa |
| POST | /api/tasks | Criar tarefa |
| PUT | /api/tasks/{id} | Atualizar tarefa |
| DELETE | /api/tasks/{id} | Excluir tarefa |

### Filtros

Exemplo:

```text
GET /api/tasks?status=3&priority=3
```

Também é possível filtrar por `categoryId`.

## Prioridades

| Valor | Prioridade |
|---|---|
| 1 | Baixa |
| 2 | Média |
| 3 | Alta |

## Status

| Valor | Status |
|---|---|
| 1 | Pendente |
| 2 | Em andamento |
| 3 | Concluída |

## Integração com o frontend

Os endpoints de tarefas e categorias exigem o envio do token JWT no cabeçalho da requisição:

```text
Authorization: Bearer TOKEN_JWT
```

Origens locais autorizadas pelo CORS:

- http://localhost:5500
- http://127.0.0.1:5500
- http://localhost:5173
- http://localhost:3000

Os prazos devem ser enviados em formato ISO 8601, preferencialmente em UTC.

A confirmação de exclusão das tarefas deverá ser realizada na interface do usuário.

## Qualidade e testes automatizados

Para garantir a qualidade e a confiabilidade do sistema Donezo, foram implementados cinco testes unitários utilizando o framework xUnit.

Os testes validam as regras de negócio da entidade `TaskItem`, contribuindo para a identificação de falhas e a prevenção de regressões no sistema.

### Estrutura dos testes

```text
backend/
└── Donezo.Tests/
    └── UnitTest1.cs
```

### Cenários testados

| Teste | Cenário | Resultado esperado |
|---|---|---|
| 01 | Tarefa com prazo vencido | Deve estar atrasada |
| 02 | Tarefa com prazo futuro | Não deve estar atrasada |
| 03 | Tarefa sem prazo definido | Não deve estar atrasada |
| 04 | Tarefa concluída com prazo vencido | Não deve estar atrasada |
| 05 | Criação de uma nova tarefa | Deve possuir status pendente |

### Executar os testes

Com o .NET SDK 10 instalado, execute o seguinte comando na raiz do projeto:

```powershell
dotnet test backend/Donezo.Tests
```

Os testes também podem ser executados automaticamente pelo GitHub Actions.

## Integração contínua (CI)

O projeto utiliza GitHub Actions para automatizar a execução dos testes do backend, contribuindo para a manutenção da qualidade do código.

O arquivo de configuração está localizado em:

```text
.github/workflows/tests.yml
```

### Etapas da pipeline

1. Checkout do repositório.
2. Configuração do ambiente .NET 10.
3. Restauração das dependências.
4. Execução dos testes unitários.
5. Verificação do resultado da execução.

### Benefícios da integração contínua

- Automação da execução dos testes.
- Identificação antecipada de falhas.
- Prevenção de regressões.
- Padronização do processo de validação.
- Maior confiabilidade nas alterações do código.
- Melhoria da qualidade e manutenção do software.

### Resultados obtidos

Os testes automatizados e a configuração da integração contínua foram incorporados à branch principal do repositório oficial por meio dos Pull Requests nº 2 e nº 3.

As três execuções registradas no GitHub Actions do repositório oficial foram concluídas com sucesso.

| Execução | Resultado | Duração |
|---|---|---|
| Integração do Pull Request nº 2 | Sucesso | 33 segundos |
| Adição do quinto teste unitário | Sucesso | 24 segundos |
| Integração do Pull Request nº 3 | Sucesso | 46 segundos |

### Evidências e rastreabilidade

- [Pull Request nº 2 - Testes unitários e integração contínua](https://github.com/brureads/donezo/pull/2)
- [Pull Request nº 3 - Complementação dos testes unitários](https://github.com/brureads/donezo/pull/3)
- [GitHub Actions - Execuções da pipeline](https://github.com/brureads/donezo/actions)

## Segurança

- Senhas protegidas com PBKDF2 e salt aleatório.
- Tokens JWT assinados com HMAC-SHA256.
- Credenciais armazenadas fora do repositório.
- Controle de acesso por usuário.
- Auditoria de vulnerabilidades das dependências NuGet.
- Comunicação HTTPS no ambiente de desenvolvimento.

## Status do projeto

- Backend implementado e submetido a testes manuais.
- Frontend implementado e integrado à API.
- Testes manuais de integração realizados.
- Cinco testes unitários implementados com xUnit.
- Integração contínua configurada com GitHub Actions.
- Pipeline de testes executada com sucesso.
- Testes automatizados integrados à branch principal.
- Documentação técnica atualizada.
- Documentação acadêmica em desenvolvimento.

## Informações acadêmicas

Centro Universitário de Brasília — CEUB

Curso: Ciência da Computação

Disciplina: Desenvolvimento de Sistemas

Ano: 2026

## Frontend

O frontend do Donezo foi desenvolvido utilizando HTML5, CSS3 e JavaScript, com uma interface responsiva e integrada à API REST.

### Funcionalidades da interface

- Cadastro e login de usuários.
- Gerenciamento da sessão com JWT.
- Dashboard com indicadores de produtividade.
- Cadastro, consulta, edição e exclusão de tarefas.
- Gerenciamento de categorias.
- Filtros por status, prioridade e categoria.
- Identificação de tarefas atrasadas.
- Conclusão e reabertura de tarefas.
- Confirmação de exclusão.
- Mensagens de sucesso e erro.
- Logout.

### Executar o frontend

1. Iniciar o Docker e o banco de dados.
2. Executar o backend conforme as instruções anteriores.
3. Instalar a extensão Live Server no Visual Studio Code.
4. Abrir a pasta frontend.
5. Clicar com o botão direito no arquivo index.html.
6. Selecionar Open with Live Server.

Endereço local do frontend:

http://127.0.0.1:5500/frontend/index.html

Endereço da API:

https://localhost:7085

### Organização dos arquivos

| Arquivo | Responsabilidade |
|---|---|
| index.html | Tela de login |
| cadastro.html | Tela de cadastro |
| dashboard.html | Painel principal |
| style.css | Estilização e responsividade |
| api.js | Comunicação com a API REST |
| auth.js | Cadastro e autenticação |
| dashboard.js | Gerenciamento de tarefas e categorias |

### Validação

O frontend foi submetido a testes manuais de funcionamento e integração com o backend, contemplando autenticação, gerenciamento de tarefas e categorias, filtros, atualização dos indicadores e tratamento de erros.
