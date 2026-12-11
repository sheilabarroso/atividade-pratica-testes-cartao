// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'G#15';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Arthur Rebouças do Carmo (2025019454)',
  'Sheila Matias Barroso (2025014897)',
  'Carlos Rodrigo Ferreira da Silva (2025014304)',
  'Vitoria Cavalcante Souza (2025019481)'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

// Substitui o módulo do sistema externo por um Mock automático do Jest.
// Assim, consultarInadimplencia() deixa de usar Math.random() e passa a
// retornar exatamente o valor configurado em cada teste.
jest.mock('../src/consultaCliente');

const { consultarInadimplencia } = require('../src/consultaCliente');
const { solicitarCartao } = require('../src/solicitaCartao');

// Dados de um solicitante válido, reutilizados nos testes.
const NOME = 'Ana Souza';
const IDADE = 30;
const CPF = '123.456.789-00';

describe('solicitarCartao()', () => {
  beforeEach(() => {
    // Reinicia chamadas registradas e valores configurados do Mock,
    // garantindo que um teste não interfira no outro.
    consultarInadimplencia.mockReset();
  });

  // ------------------------------------------
  // A. Validação da idade
  // ------------------------------------------
  describe('A. Validação da idade', () => {
    test('lança exceção quando a idade é inferior a 18 anos', () => {
      expect(() => solicitarCartao(NOME, 17, CPF, 3000)).toThrow(
        'Idade inválida'
      );
    });

    test('lança exceção quando a idade não é um número inteiro', () => {
      expect(() => solicitarCartao(NOME, 18.5, CPF, 3000)).toThrow(
        'Idade inválida'
      );
    });

    test.each([
      ['menor de idade', 17],
      ['não inteira', 25.7]
    ])(
      'não consulta a inadimplência quando a idade é %s (%p)',
      (_descricao, idade) => {
        expect(() => solicitarCartao(NOME, idade, CPF, 3000)).toThrow(Error);
        expect(consultarInadimplencia).not.toHaveBeenCalled();
      }
    );

    test('permite que a solicitação com idade igual a 18 anos prossiga para a análise', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(NOME, 18, CPF, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
    });
  });

  // ------------------------------------------
  // B. Consulta de inadimplência
  // ------------------------------------------
  describe('B. Consulta de inadimplência', () => {
    test('nega a solicitação de um cliente inadimplente', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(NOME, IDADE, CPF, 3000);

      expect(resultado).toEqual({
        nome: NOME,
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Cliente possui inadimplência'
      });
    });

    test('encaminha o CPF informado para a função de consulta', () => {
      consultarInadimplencia.mockReturnValue(false);

      solicitarCartao(NOME, IDADE, CPF, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(consultarInadimplencia).toHaveBeenCalledWith(CPF);
    });

    test('a inadimplência impede a aprovação mesmo com renda suficiente para o Premium', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(NOME, IDADE, CPF, 20000);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe('Cliente possui inadimplência');
    });
  });

  // ------------------------------------------
  // C. Análise da renda (cliente adimplente)
  // ------------------------------------------
  describe('C. Análise da renda', () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test('reprova cliente adimplente com renda inferior a R$ 1.500', () => {
      const resultado = solicitarCartao(NOME, IDADE, CPF, 1499.99);

      expect(resultado).toEqual({
        nome: NOME,
        modalidade: 'Não aprovado',
        limite: 0,
        motivo: 'Renda insuficiente'
      });
    });

    test('aprova a modalidade Padrão com renda exatamente igual a R$ 1.500', () => {
      const resultado = solicitarCartao(NOME, IDADE, CPF, 1500);

      expect(resultado).toEqual({
        nome: NOME,
        modalidade: 'Padrão',
        limite: 1500,
        motivo: 'Solicitação aprovada'
      });
    });

    test('aprova a modalidade Padrão com renda de R$ 4.999,99', () => {
      const resultado = solicitarCartao(NOME, IDADE, CPF, 4999.99);

      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });

    test('aprova a modalidade Premium com renda exatamente igual a R$ 5.000', () => {
      const resultado = solicitarCartao(NOME, IDADE, CPF, 5000);

      expect(resultado).toEqual({
        nome: NOME,
        modalidade: 'Premium',
        limite: 10000,
        motivo: 'Solicitação aprovada'
      });
    });

    test('aprova a modalidade Premium com renda superior a R$ 5.000', () => {
      const resultado = solicitarCartao(NOME, IDADE, CPF, 12000);

      expect(resultado.modalidade).toBe('Premium');
      expect(resultado.limite).toBe(10000);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });
  });

  // ------------------------------------------
  // D. Retorno da função
  // ------------------------------------------
  describe('D. Retorno da função', () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test('o objeto retornado contém os campos nome, modalidade, limite e motivo', () => {
      const resultado = solicitarCartao(NOME, IDADE, CPF, 3000);

      expect(Object.keys(resultado).sort()).toEqual(
        ['limite', 'modalidade', 'motivo', 'nome'].sort()
      );
      expect(typeof resultado.nome).toBe('string');
      expect(typeof resultado.modalidade).toBe('string');
      expect(typeof resultado.limite).toBe('number');
      expect(typeof resultado.motivo).toBe('string');
    });

    test('remove os espaços em branco no início e no final do nome', () => {
      const resultado = solicitarCartao('   Ana Souza   ', IDADE, CPF, 3000);

      expect(resultado.nome).toBe('Ana Souza');
    });
  });
});
