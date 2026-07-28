const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'unifique-rn-dev-secret-troque-em-producao';

function assinar(user) {
  return jwt.sign(user, SECRET, { expiresIn: '12h' });
}

function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Token não informado.' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

function somenteAdmin(req, res, next) {
  if (req.user.tipo !== 'admin') return res.status(403).json({ erro: 'Acesso restrito ao administrador.' });
  next();
}
function somenteGerente(req, res, next) {
  if (req.user.tipo !== 'gerente') return res.status(403).json({ erro: 'Acesso restrito a gerentes.' });
  next();
}
function somenteVendedor(req, res, next) {
  if (req.user.tipo !== 'vendedor') return res.status(403).json({ erro: 'Acesso restrito a consultores.' });
  next();
}
function gerenteOuAdmin(req, res, next) {
  if (req.user.tipo !== 'gerente' && req.user.tipo !== 'admin') return res.status(403).json({ erro: 'Acesso restrito.' });
  next();
}

module.exports = { assinar, autenticar, somenteAdmin, somenteGerente, somenteVendedor, gerenteOuAdmin, SECRET };
