import 'dotenv/config';
import express from 'express';

import ParseCookiesMiddleware from './app/Http/Middlewares/ParseCookiesMiddleware.js';
import MetricsMiddleware from './app/Http/Middlewares/MetricsMiddleware.js';
import AuthMiddleware from './app/Http/Middlewares/AuthMiddleware.js';
import UploadMiddleware from './app/Http/Middlewares/UploadMiddleware.js';

import * as AuthController from './app/Http/Controllers/AuthController.js';
import * as UserController from './app/Http/Controllers/UserController.js';
import * as MeController from './app/Http/Controllers/MeController.js';
import * as ImageController from './app/Http/Controllers/ImageController.js';
import * as AddressController from './app/Http/Controllers/AddressController.js';
import * as CourseController from './app/Http/Controllers/CourseController.js';
import * as SearchController from './app/Http/Controllers/SearchController.js';
import * as MetricsController from './app/Http/Controllers/MetricsController.js';

const app = express();

// ── Middlewares globais ───────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(ParseCookiesMiddleware);
app.use(MetricsMiddleware);
app.use(AuthMiddleware);

// ── Auth ──────────────────────────────────────────────────────────────────────
app.post('/users',  AuthController.register);
app.post('/login',  AuthController.login);
app.post('/logout', AuthController.logout);

// ── Me ────────────────────────────────────────────────────────────────────────
app.get('/me',  MeController.show);
app.put('/me',  MeController.update);

// ── Pictures ──────────────────────────────────────────────────────────────────
app.post('/me/picture',          UploadMiddleware.single('picture'), ImageController.upload);
app.get('/me/picture',           ImageController.download);
app.get('/users/:id/picture',    ImageController.download);

// ── Addresses ─────────────────────────────────────────────────────────────────
app.get('/me/addresses',         AddressController.index);
app.post('/me/addresses',        AddressController.store);
app.put('/me/addresses/:id',     AddressController.update);
app.delete('/me/addresses/:id',  AddressController.destroy);

// ── My Courses ────────────────────────────────────────────────────────────────
app.get('/me/courses',           CourseController.myCourses);
app.post('/me/courses',          CourseController.enroll);
app.delete('/me/courses/:id',    CourseController.unenroll);

// ── Users ─────────────────────────────────────────────────────────────────────
app.get('/users',                UserController.index);

// ── Courses ───────────────────────────────────────────────────────────────────
app.get('/courses',              CourseController.index);
app.post('/courses',             CourseController.store);
app.put('/courses/:id',          CourseController.update);
app.delete('/courses/:id',       CourseController.destroy);

// ── Search ────────────────────────────────────────────────────────────────────
app.get('/search/users',         SearchController.searchUsers);

// ── Metrics ───────────────────────────────────────────────────────────────────
app.get('/metrics',              MetricsController.index);

// ── Error handler global ──────────────────────────────────────────────────────
app.use((err, _request, response, _next) => {
  const status = err.status ?? 500;
  const message = err.message ?? 'Erro interno do servidor';
  return response.status(status).json({ error: message });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`[web] server running on port ${PORT}`);
});
