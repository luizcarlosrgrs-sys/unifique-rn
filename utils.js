function isBL(produto) { return /banda larga/i.test(produto || ''); }
function isMovel5G(produto) { return /móvel|movel/i.test(produto || ''); }
function isRenov(tipo) { return /renova/i.test(tipo || ''); }

function vendasDoVendedor(data, vendedorId, mes) {
  return data.vendas.filter(s => s.vendedorId === vendedorId && (!mes || s.mesAno === mes));
}

function kpisVendedor(data, vendedorId, mes) {
  const vs = vendasDoVendedor(data, vendedorId, mes);
  const qtdBL = vs.filter(s => isBL(s.produto)).length;
  const qtdMovel5G = vs.filter(s => isMovel5G(s.produto)).length;
  const rReno = vs.filter(s => isRenov(s.tipo)).reduce((a, s) => a + (s.valor || 0), 0);
  const comissaoTotal = vs.reduce((a, s) => a + (s.comissaoValor || 0), 0);
  return { qtdBL, qtdMovel5G, rReno, comissaoTotal, totalVendas: vs.length };
}

function diasNoMes(mes) {
  const [y, m] = mes.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function projecao(valorAtual, mes) {
  const hoje = new Date();
  const [y, m] = mes.split('-').map(Number);
  let diaRef = diasNoMes(mes);
  if (hoje.getFullYear() === y && (hoje.getMonth() + 1) === m) diaRef = hoje.getDate();
  const total = diasNoMes(mes);
  if (diaRef <= 0) return valorAtual;
  return (valorAtual / diaRef) * total;
}

function vendedoresDoGerente(data, gerenteId) {
  return data.vendedores.filter(v => v.gerenteId === gerenteId);
}

module.exports = { isBL, isMovel5G, isRenov, vendasDoVendedor, kpisVendedor, diasNoMes, projecao, vendedoresDoGerente };
