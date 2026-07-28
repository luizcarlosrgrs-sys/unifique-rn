const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const cadastrosRoutes = require('./routes/cadastros');
const vendasRoutes = require('./routes/vendas');
const outrosRoutes = require('./routes/outros');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api', cadastrosRoutes);   // /api/gerentes, /api/vendedores (admin)
app.use('/api', vendasRoutes);      // /api/vendas, /api/kpis, /api/ranking
app.use('/api', outrosRoutes);      // /api/comissoes, /api/contestacoes, /api/historico

app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Unifique RN rodando na porta ${PORT}`));
