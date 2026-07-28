const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_FILE = path.join(__dirname, 'data', 'db.json');

function seed() {
  const mes = new Date().toISOString().slice(0, 7);
  const hash = (s) => bcrypt.hashSync(s, 10);

  const gerentes = [
    { id: 'ger1', nome: 'Márcia Hermann', login: 'marcia', senhaHash: hash('123456') },
    { id: 'ger2', nome: 'Luiz Carlos', login: 'luiz', senhaHash: hash('123456') }
  ];
  const vendedores = [
    { id: 'v1', nome: 'Geraldo', login: 'geraldo', senhaHash: hash('123456'), gerenteId: 'ger1' },
    { id: 'v2', nome: 'Johannys', login: 'johannys', senhaHash: hash('123456'), gerenteId: 'ger1' },
    { id: 'v3', nome: 'Fran', login: 'fran', senhaHash: hash('123456'), gerenteId: 'ger1' },
    { id: 'v4', nome: 'Ana Rebeca', login: 'ana', senhaHash: hash('123456'), gerenteId: 'ger2' },
    { id: 'v5', nome: 'Andressa K', login: 'andressa', senhaHash: hash('123456'), gerenteId: 'ger2' }
  ];
  const vendas = [
    { id: 's1', vendedorId: 'v1', protocolo: '16145999', tipo: 'Novo Acesso', cliente: 'Mayk Emanuel Marcolino', produto: 'Banda Larga', dataVenda: `${mes}-01`, valor: 119.9, comissaoValor: 37.17, mesAno: mes },
    { id: 's2', vendedorId: 'v1', protocolo: '16168323', tipo: 'Novo Acesso', cliente: 'Eduardo Ramirez Pinedo', produto: 'Banda Larga', dataVenda: `${mes}-01`, valor: 139.9, comissaoValor: 43.37, mesAno: mes },
    { id: 's3', vendedorId: 'v1', protocolo: '16375299', tipo: 'Renovação Contratual', cliente: 'Gabriela Ramos', produto: 'Banda Larga', dataVenda: `${mes}-02`, valor: 55.2, comissaoValor: 17.11, mesAno: mes },
    { id: 's4', vendedorId: 'v2', protocolo: '16090831', tipo: 'Novo Acesso', cliente: 'Ogma Gestao de Servicos EIRELI', produto: 'Banda Larga', dataVenda: `${mes}-01`, valor: 139.9, comissaoValor: 0, mesAno: mes },
    { id: 's5', vendedorId: 'v2', protocolo: '16823865', tipo: 'Novo Acesso', cliente: 'Lucilano Da Silva', produto: 'Telefonia móvel 5G', dataVenda: `${mes}-10`, valor: 0, comissaoValor: 0, mesAno: mes },
    { id: 's6', vendedorId: 'v3', protocolo: '5993115', tipo: 'Renovação Contratual', cliente: 'Karine da Silva Guilherme dos Santos', produto: 'Telefonia móvel 5G', dataVenda: `${mes}-01`, valor: 220.11, comissaoValor: 90, mesAno: mes },
    { id: 's7', vendedorId: 'v3', protocolo: '6769270', tipo: 'Novo Acesso', cliente: 'Roberto Toledo Machado', produto: 'Banda Larga', dataVenda: `${mes}-09`, valor: 139.9, comissaoValor: 13.99, mesAno: mes },
    { id: 's8', vendedorId: 'v4', protocolo: '70010001', tipo: 'Novo Acesso', cliente: 'Cliente Demo 1', produto: 'Banda Larga', dataVenda: `${mes}-03`, valor: 129.9, comissaoValor: 25.98, mesAno: mes },
    { id: 's9', vendedorId: 'v5', protocolo: '70020001', tipo: 'Novo Acesso', cliente: 'Cliente Demo 3', produto: 'Banda Larga', dataVenda: `${mes}-04`, valor: 159.9, comissaoValor: 31.98, mesAno: mes }
  ];
  const metas = {};
  vendedores.forEach(v => { metas[v.id] = {}; metas[v.id][mes] = { qtdBL: 15, qtdMovel5G: 10, rReno: 1500 }; });

  const comissoes = [
    { id: 'c1', vendedorId: 'v1', mesAno: mes, valor: 184.3, status: 'pendente', obs: 'Comissão apurada sobre ativações do mês.' },
    { id: 'c2', vendedorId: 'v2', mesAno: mes, valor: 96.4, status: 'pendente', obs: '' },
    { id: 'c3', vendedorId: 'v3', mesAno: mes, valor: 204.09, status: 'validado', obs: 'Renovações com mobilidade.' },
    { id: 'c4', vendedorId: 'v4', mesAno: mes, valor: 71.98, status: 'pendente', obs: '' },
    { id: 'c5', vendedorId: 'v5', mesAno: mes, valor: 31.98, status: 'pendente', obs: '' }
  ];

  const protocolosSistema = ['16145999', '16168323', '16375299', '16090831', '16823865', '5993115', '6769270', '99998888'];
  const protocolosConsultor = ['16145999', '16168323', '16375299', '16090831', '5993115', '6769270', '77776666'];

  return {
    admin: { login: 'admin', senhaHash: hash('admin123') },
    gerentes, vendedores, vendas, metas, comissoes,
    protocolosSistema, protocolosConsultor, historico: {}
  };
}

let cache = null;
let writeQueue = Promise.resolve();

function ensureFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed(), null, 2));
  }
}

function read() {
  if (cache) return cache;
  ensureFile();
  cache = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  return cache;
}

function write(data) {
  cache = data;
  writeQueue = writeQueue.then(() => new Promise((resolve, reject) => {
    fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), (err) => {
      if (err) return reject(err);
      resolve();
    });
  }));
  return writeQueue;
}

module.exports = { read, write, uid: () => 'id_' + Math.random().toString(36).slice(2, 10) };
