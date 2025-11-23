// server.js
import express from 'express';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

import authRoutes from './routes/auth.js';
import fileRoutes from './routes/file.js';

const app = express();
app.use(express.json());

// Servir arquivos estáticos (frontend)
app.use(express.static(path.resolve('.')));

// Montar rotas modularizadas
app.use('/auth', authRoutes);
app.use('/file', fileRoutes);

// rota raiz simples
app.get('/', (req, res) => {
  res.send('🚀 Servidor rodando com autenticação JWT e upload protegido (modular).');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
});
