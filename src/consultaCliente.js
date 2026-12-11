// Declara a função responsável por consultar a situação financeira do cliente.
// Recebe o CPF como parâmetro.
function consultarInadimplencia(cpf) {
  // Retorna true se o cliente possuir inadimplência
  // e false caso contrário.
  return Math.random() < 0.3;
}

// Exporta a função para utilização em outros módulos.
module.exports = { consultarInadimplencia };
