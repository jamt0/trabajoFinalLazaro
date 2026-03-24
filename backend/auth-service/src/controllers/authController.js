import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'quickbite_secret';

// Base de datos en memoria
let users = [
  { id: 1, name: 'Admin', email: 'admin@quickbite.com', password: 'admin123', role: 'admin' },
  { id: 2, name: 'Cliente Demo', email: 'cliente@quickbite.com', password: 'cliente123', role: 'cliente' },
];
let nextId = 3;

// ── POST /api/auth/register
const register = (req, res) => {
  const { name, email, password, role = 'cliente' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email y password son requeridos' });
  }

  if (users.find(u => u.email === email)) {
    return res.status(409).json({ error: 'El email ya está registrado' });
  }

  const newUser = { id: nextId++, name, email, password, role };
  users.push(newUser);

  const token = jwt.sign({ sub: email, role, userId: newUser.id }, JWT_SECRET, { expiresIn: '24h' });

  return res.status(201).json({
    message: 'Usuario registrado exitosamente',
    user: { id: newUser.id, name, email, role },
    token,
  });
};

// ── POST /api/auth/login
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son requeridos' });
  }

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const token = jwt.sign({ sub: user.email, role: user.role, userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

  return res.json({
    message: 'Login exitoso',
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    token,
  });
};

export default { register, login };
