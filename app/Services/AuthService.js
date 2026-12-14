import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../Models/index.js';
import { publishToQueue } from './QueueService.js';

const toSafeUser = (user) => {
  const { password: _password, ...safe } = user.toJSON();
  return safe;
};

const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ where: { email } });

  if (existing) {
    const error = new Error('E-mail já cadastrado.');
    error.status = 409;
    throw error;
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash });

  try {
    await publishToQueue('sync-elastic', { action: 'index', userId: user.id });
  } catch {
    // falha no enfileiramento não impede o cadastro
  }

  return toSafeUser(user);
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    const error = new Error('Credenciais inválidas.');
    error.status = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const error = new Error('Credenciais inválidas.');
    error.status = 401;
    throw error;
  }

  const token = jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: Number(process.env.JWT_EXPIRES_IN ?? 86400) }
  );

  return { token, user: toSafeUser(user) };
};

export { register, login };
