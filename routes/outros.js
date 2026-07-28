const express = require('express');
const db = require('../db');
const { autenticar, gerenteOuAdmin } = require('../middleware/auth');
const { vendedoresDoGerente, isBL, isMovel5G, isRenov } = require('../utils');

const router = express.Router();
router.use(autenticar);

/* ---------- Comissões ---------- */
router.get('/comissoes', (req, res) => {
  const data = db.read();
  const { mes } = req.query;
  let lista = data.comissoes;
  if (req.user.tipo === 'vendedor') lista = lista.filter(c => c.vendedorId === req.user.id);
  else if (req.user.tipo === 'gerente') {
    const equipe = vendedoresDoGerente(data, req.user.id).map(v => v.id);
    lista = lista.filter(c => equipe.includes(c.vendedorId));
  }
  if (mes) lista = lista.filter(c => c.mesAno === mes);
  res.json(lista);
});

router.post('/comissoes', gerenteOuAdmin, (req, res) => {
  const { vendedorId, mesAno, valor, obs } = req.body;
  const data = db.read();
  if (req.user.tipo === 'gerente') {
    const v = data.vendedores.find(x => x.id === vendedorId);
    if (!v || v.gerenteId !== req.user.id) return res.status(403).json({ erro: 'Vendedor não pertence à sua equipe.' });
  }
  let c = data.comissoes.find(x => x.vendedorId === vendedorId && x.mesAno === mesAno);
  if (!c) { c = { id: db.uid(), vendedorId, mesAno, valor: 0, status: 'pendente', obs: '' }; data.comissoes.push(c); }
  if (valor !== undefined) { c.valor = parseFloat(valor) || 0; c.status = 'pendente'; }
  if (obs !== undefined) c.obs = obs;
  db.write(data);
  res.status(201).json(c);
});

router.patch('/comissoes/:id/validar', (req, res) => {
  const data = db.read();
  const c = data.comissoes.find(x => x.id === req.params.id);
  if (!c) return res.status(404).json({ erro: 'Comissão não encontrada.' });
  if (req.user.tipo !== 'vendedor' || c.vendedorId !== req.user.id) return res.status(403).json({ erro: 'Somente o próprio consultor valida sua comissão.' });
  c.status = 'validado';
  db.write(data);
  res.json(c);
});

/* ---------- Contestações ---------- */
router.get('/contestacoes', (req, res) => {
  const data = db.read();
  const sistemaOnly = data.protocolosSistema.filter(p => !data.protocolosConsultor.includes(p));
  const consultorOnly = data.protocolosConsultor.filter(p => !data.protocolosSistema.includes(p));
  res.json({ sistemaOnly, consultorOnly });
});

router.post('/contestacoes/sistema', gerenteOuAdmin, (req, res) => {
  const { protocolo } = req.body;
  if (!protocolo) return res.status(400).json({ erro: 'Informe o protocolo.' });
  const data = db.read();
  if (!data.protocolosSistema.includes(protocolo)) data.protocolosSistema.push(protocolo);
  db.write(data);
  res.status(201).json({ ok: true });
});

router.post('/contestacoes/consultor', (req, res) => {
  const { protocolo } = req.body;
  if (!protocolo) return res.status(400).json({ erro: 'Informe o protocolo.' });
  const data = db.read();
  if (!data.protocolosConsultor.includes(protocolo)) data.protocolosConsultor.push(protocolo);
  db.write(data);
  res.status(201).json({ ok: true });
});

/* ---------- Histórico ---------- */
router.get('/historico', (req, res) => {
  const data = db.read();
  const meses = Object.keys(data.historico).sort().reverse();
  const resultado = meses.map(m => {
    const snap = data.historico[m];
    let vendas = snap.vendas;
    if (req.user.tipo === 'vendedor') vendas = vendas.filter(s => s.vendedorId === req.user.id);
    else if (req.user.tipo === 'gerente') {
      const equipe = vendedoresDoGerente(data, req.user.id).map(v => v.id);
      vendas = vendas.filter(s => equipe.includes(s.vendedorId));
    }
    const comissaoTotal = vendas.reduce((a, s) => a + (s.comissaoValor || 0), 0);
    return {
      mes: m, fechadoEm: snap.fechadoEm,
      qtdBL: vendas.filter(s => isBL(s.produto)).length,
      qtdMovel5G: vendas.filter(s => isMovel5G(s.produto)).length,
      rReno: vendas.filter(s => isRenov(s.tipo)).reduce((a, s) => a + (s.valor || 0), 0),
      comissaoTotal
    };
  });
  res.json(resultado);
});

router.post('/historico/fechar', gerenteOuAdmin, (req, res) => {
  const { mes } = req.body;
  if (!mes) return res.status(400).json({ erro: 'Informe o mês (AAAA-MM).' });
  const data = db.read();
  data.historico[mes] = { vendas: data.vendas.filter(s => s.mesAno === mes), fechadoEm: new Date().toISOString() };
  db.write(data);
  res.status(201).json({ ok: true, mes });
});

module.exports = router;
