const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { autenticar, somenteAdmin } = require('../middleware/auth');

const router = express.Router();

/* ---- Gerentes ---- */
router.get('/gerentes', autenticar, somenteAdmin, (req, res) => {
  const data = db.read();
  res.json(data.gerentes.map(g => ({ id: g.id, nome: g.nome, login: g.login })));
});

router.post('/gerentes', autenticar, somenteAdmin, (req, res) => {
  const { nome, login, senha } = req.body;
  if (!nome || !login || !senha) return res.status(400).json({ erro: 'Preencha nome, login e senha.' });
  const data = db.read();
  if (data.gerentes.some(g => g.login === login)) return res.status(409).json({ erro: 'Login já existe.' });
  const g = { id: db.uid(), nome, login, senhaHash: bcrypt.hashSync(senha, 10) };
  data.gerentes.push(g);
  db.write(data);
  res.status(201).json({ id: g.id, nome: g.nome, login: g.login });
});

router.put('/gerentes/:id', autenticar, somenteAdmin, (req, res) => {
  const data = db.read();
  const g = data.gerentes.find(x => x.id === req.params.id);
  if (!g) return res.status(404).json({ erro: 'Gerente não encontrado.' });
  const { nome, login, senha } = req.body;
  if (login && data.gerentes.some(x => x.login === login && x.id !== g.id)) return res.status(409).json({ erro: 'Login já existe.' });
  if (nome) g.nome = nome;
  if (login) g.login = login;
  if (senha) g.senhaHash = bcrypt.hashSync(senha, 10);
  db.write(data);
  res.json({ id: g.id, nome: g.nome, login: g.login });
});

router.delete('/gerentes/:id', autenticar, somenteAdmin, (req, res) => {
  const data = db.read();
  data.gerentes = data.gerentes.filter(g => g.id !== req.params.id);
  data.vendedores.forEach(v => { if (v.gerenteId === req.params.id) v.gerenteId = ''; });
  db.write(data);
  res.status(204).end();
});

/* ---- Vendedores ---- */
router.get('/vendedores', autenticar, somenteAdmin, (req, res) => {
  const data = db.read();
  res.json(data.vendedores.map(v => ({ id: v.id, nome: v.nome, login: v.login, gerenteId: v.gerenteId })));
});

router.post('/vendedores', autenticar, somenteAdmin, (req, res) => {
  const { nome, login, senha, gerenteId } = req.body;
  if (!nome || !login || !senha) return res.status(400).json({ erro: 'Preencha nome, login e senha.' });
  const data = db.read();
  if (data.vendedores.some(v => v.login === login)) return res.status(409).json({ erro: 'Login já existe.' });
  const v = { id: db.uid(), nome, login, senhaHash: bcrypt.hashSync(senha, 10), gerenteId: gerenteId || '' };
  data.vendedores.push(v);
  const mes = new Date().toISOString().slice(0, 7);
  data.metas[v.id] = { [mes]: { qtdBL: 15, qtdMovel5G: 10, rReno: 1500 } };
  db.write(data);
  res.status(201).json({ id: v.id, nome: v.nome, login: v.login, gerenteId: v.gerenteId });
});

router.put('/vendedores/:id', autenticar, somenteAdmin, (req, res) => {
  const data = db.read();
  const v = data.vendedores.find(x => x.id === req.params.id);
  if (!v) return res.status(404).json({ erro: 'Vendedor não encontrado.' });
  const { nome, login, senha, gerenteId } = req.body;
  if (login && data.vendedores.some(x => x.login === login && x.id !== v.id)) return res.status(409).json({ erro: 'Login já existe.' });
  if (nome) v.nome = nome;
  if (login) v.login = login;
  if (senha) v.senhaHash = bcrypt.hashSync(senha, 10);
  if (gerenteId !== undefined) v.gerenteId = gerenteId;
  db.write(data);
  res.json({ id: v.id, nome: v.nome, login: v.login, gerenteId: v.gerenteId });
});

router.delete('/vendedores/:id', autenticar, somenteAdmin, (req, res) => {
  const data = db.read();
  data.vendedores = data.vendedores.filter(v => v.id !== req.params.id);
  db.write(data);
  res.status(204).end();
});

module.exports = router;
