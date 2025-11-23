// routes/auth.js
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as userModel from '../models/userModel.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'chave_secreta_fallback';

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ mensagem: 'username, email e password são obrigatórios.' });
    }

    if (userModel.findByUsername(username)) {
      return res.status(400).json({ mensagem: 'Nome de usuário já existe.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const novo = userModel.addUser({ username, email, passwordHash }); // role default 'user'
    return res.status(201).json({ mensagem: 'Usuário criado com sucesso.', userId: novo.id });
  } catch (err) {
    console.error('Erro em /auth/register', err);
    return res.status(500).json({ mensagem: 'Erro interno.' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ mensagem: 'username e password são obrigatórios.' });
    }

    const usuario = userModel.findByUsername(username);
    if (!usuario) {
      return res.status(401).json({ mensagem: 'Credenciais inválidas.' });
    }

    const senhaCorreta = await bcrypt.compare(password, usuario.passwordHash);
    if (!senhaCorreta) {
      return res.status(401).json({ mensagem: 'Credenciais inválidas.' });
    }

    // Inclui role no payload
    const token = jwt.sign(
      { userId: usuario.id, userRole: usuario.role },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso!',
      token
    });

  } catch (err) {
    console.error('Erro em /auth/login', err);
    return res.status(500).json({ mensagem: 'Erro interno.' });
  }
});

export default router;
