const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { assinar } = require('../middleware/auth');

const router = express.Router();

router.post('/login', (req, res) => {
  const { tipo, login, senha } = req.body;
  const data = db.read();

  if (tipo === 'admin') {
    if (login === data.admin.login && bcrypt.compareSync(senha || '', data.admin.senhaHash)) {
      const user = { tipo: 'admin', id: 'admin', nome: 'Administrador' };
      return res.json({ token: assinar(user), user });
    }
  } else if (tipo === 'gerente') {
    const g = data.gerentes.find(x => x.login === login);
    if (g && bcrypt.compareSync(senha || '', g.senhaHash)) {
      const user = { tipo: 'gerente', id: g.id, nome: g.nome };
      return res.json({ token: assinar(user), user });
    }
  } else if (tipo === 'vendedor') {
    const v = data.vendedores.find(x => x.login === login);
    if (v && bcrypt.compareSync(senha || '', v.senhaHash)) {
      const user = { tipo: 'vendedor', id: v.id, nome: v.nome, gerenteId: v.gerenteId };
      return res.json({ token: assinar(user), user });
    }
  } else {
    return res.status(400).json({ erro: 'Tipo de usuário inválido.' });
  }
  return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
});

module.exports = router;
