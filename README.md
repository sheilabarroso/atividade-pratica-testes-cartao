# Testes Automatizados – Solicitação de Cartão de Crédito

Atividade prática da disciplina **Segurança, Teste, Validação e Sistemas**.

Este repositório reúne os testes automatizados da função `solicitarCartao()`. A função analisa pedidos de cartão de crédito e decide se o pedido é aprovado e em qual modalidade. Os testes foram escritos com **Jest**. A consulta ao sistema externo de inadimplência é substituída por um **Mock**, e o **Prettier** confere a formatação do código.

## Grupo G#15

| Integrante | Matrícula |
|---|---|
| Arthur Rebouças do Carmo | 2025019454 |
| Sheila Matias Barroso | 2025014897 |
| Carlos Rodrigo Ferreira da Silva | 2025014304 |
| Vitoria Cavalcante Souza | 2025019481 |

## Sistema testado

A função `solicitarCartao(nome, idade, cpf, renda)` fica em `src/solicitaCartao.js` e segue três etapas:

1. **Validação da idade:** o solicitante precisa ter 18 anos ou mais, e a idade precisa ser um número inteiro. Se não for, a função lança o erro `Idade inválida`.
2. **Consulta de inadimplência:** a função chama `consultarInadimplencia(cpf)`, que fica em `src/consultaCliente.js` e representa um sistema externo.
3. **Análise da renda:** só acontece quando o cliente não está inadimplente. É ela que define a modalidade e o limite do cartão.

| Situação | Modalidade | Limite |
|---|---|---:|
| Cliente inadimplente | Não aprovado | R$ 0 |
| Renda menor que R$ 1.500 | Não aprovado | R$ 0 |
| Renda de R$ 1.500 até R$ 4.999,99 | Padrão | R$ 1.500 |
| Renda de R$ 5.000 ou mais | Premium | R$ 10.000 |

O retorno é sempre um objeto com os campos `nome`, `modalidade`, `limite` e `motivo`. O nome volta sem espaços no início e no fim.

## Estratégia de teste

### Uso de Mock

A função `consultarInadimplencia()` original devolve um resultado aleatório (`Math.random()`). Usada nos testes, ela faria os resultados mudarem a cada execução. Por isso, o módulo é substituído por um Mock do Jest:

```javascript
jest.mock('../src/consultaCliente');

consultarInadimplencia.mockReturnValue(true); // cliente inadimplente
consultarInadimplencia.mockReturnValue(false); // cliente adimplente
```

Antes de cada teste, `mockReset()` limpa o Mock, para que um teste não interfira no outro. O Mock também permite conferir se a consulta foi chamada, quantas vezes e com qual CPF.

### Cenários testados

Os testes ficam em `tests/solicitaCartao.test.js`. São 15 no total, divididos em quatro grupos (`describe`).

**A. Validação da idade**
- Idade menor que 18 lança o erro `Idade inválida`.
- Idade que não é número inteiro (por exemplo, 18.5) lança o mesmo erro.
- Com idade inválida, a consulta de inadimplência não é chamada. Esse caso é testado com 17 e com 25.7, usando `test.each`.
- Com idade igual a 18, o pedido segue normalmente para a análise.

**B. Consulta de inadimplência**
- Cliente inadimplente tem o pedido negado, com o motivo `Cliente possui inadimplência`.
- O CPF informado chega à consulta sem alteração (`toHaveBeenCalledWith`).
- A inadimplência impede a aprovação mesmo quando a renda daria direito ao cartão Premium.

**C. Análise da renda**

Os casos usam os valores exatos dos limites entre as faixas, que é onde os erros costumam aparecer.
- R$ 1.499,99: não aprovado, com o motivo `Renda insuficiente`.
- R$ 1.500,00: Padrão.
- R$ 4.999,99: Padrão.
- R$ 5.000,00: Premium.
- R$ 12.000,00: Premium.

**D. Retorno da função**
- O objeto retornado tem exatamente os campos `nome`, `modalidade`, `limite` e `motivo`, cada um com o tipo esperado.
- Os espaços no início e no fim do nome são removidos.

## Resultados

### Cobertura de `src/solicitaCartao.js`

| Indicador | Mínimo exigido | Obtido |
|---|---:|---:|
| Statements | 90% | 100% |
| Branches | 90% | 100% |
| Functions | 90% | 100% |
| Lines | 90% | 100% |

O arquivo `src/consultaCliente.js` fica fora do cálculo de cobertura, porque nos testes ele é substituído pelo Mock.

### Formatação

O código segue as regras definidas no `.prettierrc`:
- ponto e vírgula no fim de cada instrução;
- aspas simples nas strings;
- nenhuma vírgula depois do último elemento;
- indentação de dois espaços.

## Como executar

Pré-requisito: Node.js 18 ou mais recente.

```bash
git clone https://github.com/sheilabarroso/atividade-pratica-testes-cartao.git
cd atividade-pratica-testes-cartao
npm install
```

| Comando | O que faz |
|---|---|
| `npm test` | Executa os testes |
| `npm test -- --coverage` | Executa os testes e mostra o relatório de cobertura |
| `npm run format:check` | Confere a formatação com o Prettier |

A cada push, o GitHub Actions (`.github/workflows/testes.yml`) roda automaticamente os testes com cobertura e a verificação do Prettier.

## Estrutura do projeto

```
.
├── .github/workflows/testes.yml   # Verificação automática (GitHub Actions)
├── src/
│   ├── consultaCliente.js         # Consulta de inadimplência (sistema externo)
│   └── solicitaCartao.js          # Regras de análise do cartão
├── tests/
│   └── solicitaCartao.test.js     # Testes automatizados com Jest e Mock
├── .prettierrc                    # Regras de formatação
└── package.json                   # Dependências, scripts e limites de cobertura
```
