const express = require('express');
const db = require('../db');
const { autenticar } = require('../middleware/auth');
const { kpisVendedor, projecao, vendedoresDoGerente, vendasDoVendedor } = require('../utils');

const router = express.Router();
router.use(autenticar);

function podeVerVendedor(req, vendedorId) {
  const data = db.read();
  if (req.user.tipo === 'admin') return true;
  if (req.user.tipo === 'vendedor') return req.user.id === vendedorId;
  if (req.user.tipo === 'gerente') {
    const v = data.vendedores.find(x => x.id === vendedorId);
    return v && v.gerenteId === req.user.id;
  }
  return false;
}

/* Lista vendas - vendedor ve as suas, gerente ve as da equipe (com filtro), admin ve tudo */
router.get('/vendas', (req, res) => {
  const data = db.read();
  const { vendedorId, mes } = req.query;
  let alvo = [];
  if (req.user.tipo === 'vendedor') alvo = [req.user.id];
  else if (req.user.tipo === 'gerente') {
    const equipe = vendedoresDoGerente(data, req.user.id).map(v => v.id);
    alvo = vendedorId ? equipe.filter(id => id === vendedorId) : equipe;
  } else {
    alvo = vendedorId ? [vendedorId] : data.vendedores.map(v => v.id);
  }
  const vendas = data.vendas.filter(s => alvo.includes(s.vendedorId) && (!mes || s.mesAno === mes));
  res.json(vendas);
});

/* Registrar venda - apenas o proprio vendedor */
router.post('/vendas', (req, res) => {
  if (req.user.tipo !== 'vendedor') return res.status(403).json({ erro: 'Somente consultores registram vendas.' });
  const { protocolo, tipo, cliente, produto, dataVenda, valor } = req.body;
  if (!protocolo || !cliente) return res.status(400).json({ erro: 'Preencha protocolo e cliente.' });
  const data = db.read();
  const dv = dataVenda || new Date().toISOString().slice(0, 10);
  const venda = {
    id: db.uid(), vendedorId: req.user.id, protocolo, tipo: tipo || 'Novo Acesso', cliente,
    produto: produto || 'Banda Larga', dataVenda: dv, valor: parseFloat(valor) || 0,
    comissaoValor: 0, mesAno: dv.slice(0, 7)
  };
  data.vendas.push(venda);
  if (!data.protocolosConsultor.includes(protocolo)) data.protocolosConsultor.push(protocolo);
  db.write(data);
  res.status(201).json(venda);
});

/* Editar / excluir - apenas o dono */
router.put('/vendas/:id', (req, res) => {
  const data = db.read();
  const s = data.vendas.find(x => x.id === req.params.id);
  if (!s) return res.status(404).json({ erro: 'Venda não encontrada.' });
  if (req.user.tipo !== 'vendedor' || s.vendedorId !== req.user.id) return res.status(403).json({ erro: 'Você só pode editar suas próprias vendas.' });
  const { cliente, valor, tipo, produto } = req.body;
  if (cliente) s.cliente = cliente;
  if (valor !== undefined) s.valor = parseFloat(valor) || 0;
  if (tipo) s.tipo = tipo;
  if (produto) s.produto = produto;
  db.write(data);
  res.json(s);
});

router.delete('/vendas/:id', (req, res) => {
  const data = db.read();
  const s = data.vendas.find(x => x.id === req.params.id);
  if (!s) return res.status(404).json({ erro: 'Venda não encontrada.' });
  if (req.user.tipo !== 'vendedor' || s.vendedorId !== req.user.id) return res.status(403).json({ erro: 'Você só pode excluir suas próprias vendas.' });
  data.vendas = data.vendas.filter(x => x.id !== req.params.id);
  db.write(data);
  res.status(204).end();
});

/* KPIs de um vendedor especifico (com projecao) */
router.get('/kpis/:vendedorId', (req, res) => {
  if (!podeVerVendedor(req, req.params.vendedorId)) return res.status(403).json({ erro: 'Acesso negado.' });
  const data = db.read();
  const mes = req.query.mes || new Date().toISOString().slice(0, 7);
  const k = kpisVendedor(data, req.params.vendedorId, mes);
  const meta = (data.metas[req.params.vendedorId] || {})[mes] || { qtdBL: 15, qtdMovel5G: 10, rReno: 1500 };
  res.json({
    ...k, meta, mes,
    projecao: { qtdBL: projecao(k.qtdBL, mes), qtdMovel5G: projecao(k.qtdMovel5G, mes), rReno: projecao(k.rReno, mes) }
  });
});

/* Ranking da equipe de um vendedor ou gerente */
router.get('/ranking/:gerenteId', (req, res) => {
  const data = db.read();
  if (req.user.tipo === 'gerente' && req.user.id !== req.params.gerenteId) return res.status(403).json({ erro: 'Acesso negado.' });
  if (req.user.tipo === 'vendedor') {
    const v = data.vendedores.find(x => x.id === req.user.id);
    if (!v || v.gerenteId !== req.params.gerenteId) return res.status(403).json({ erro: 'Acesso negado.' });
  }
  const mes = req.query.mes || new Date().toISOString().slice(0, 7);
  const equipe = vendedoresDoGerente(data, req.params.gerenteId);
  const ranking = equipe.map(v => ({ id: v.id, nome: v.nome, ...kpisVendedor(data, v.id, mes) }));
  res.json(ranking);
});

module.exports = router;
