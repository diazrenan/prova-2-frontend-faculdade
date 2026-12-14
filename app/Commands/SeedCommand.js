import bcrypt from 'bcrypt';
import { createCommand } from '../../utils/command.js';
import { User, Address, Course, UserCourse } from '../Models/index.js';

const USERS_SEED = [
  { name: 'Aluno Faculdade',  email: 'aluno@faculdade.edu.br',   password: '123456' },
  { name: 'Maria Souza',      email: 'maria@faculdade.edu.br',    password: '123456' },
  { name: 'João Silva',       email: 'joao@faculdade.edu.br',     password: '123456' },
];

const COURSES_SEED = [
  { name: 'Desenvolvimento Web',       professor: 'Prof. Ana Lima' },
  { name: 'Arquitetura de Servidores', professor: 'Prof. Carlos Melo' },
  { name: 'Banco de Dados',            professor: 'Prof. Beatriz Costa' },
];

const ADDRESSES_SEED = [
  { name: 'Casa',       district: 'Centro',       city: 'Atibaia' },
  { name: 'Trabalho',   district: 'Jardins',      city: 'São Paulo' },
  { name: 'Faculdade',  district: 'Vila Nova',    city: 'Atibaia' },
];

export default createCommand({
  name: 'seed',
  description: 'Popula o banco de dados com dados iniciais de desenvolvimento.',
  handle: async () => {
    const hashedPasswords = await Promise.all(
      USERS_SEED.map((u) => bcrypt.hash(u.password, 10))
    );

    const users = await Promise.all(
      USERS_SEED.map((u, i) =>
        User.findOrCreate({
          where: { email: u.email },
          defaults: { name: u.name, email: u.email, password: hashedPasswords[i] },
        }).then(([user]) => user)
      )
    );

    const courses = await Promise.all(
      COURSES_SEED.map((c) =>
        Course.findOrCreate({
          where: { name: c.name },
          defaults: c,
        }).then(([course]) => course)
      )
    );

    await Promise.all(
      users.map((user, i) =>
        Address.findOrCreate({
          where: { id_user: user.id, name: ADDRESSES_SEED[i].name },
          defaults: { id_user: user.id, ...ADDRESSES_SEED[i] },
        })
      )
    );

    const enrollments = [
      { user_id: users[0].id, course_id: courses[0].id },
      { user_id: users[0].id, course_id: courses[1].id },
      { user_id: users[1].id, course_id: courses[1].id },
      { user_id: users[1].id, course_id: courses[2].id },
      { user_id: users[2].id, course_id: courses[0].id },
      { user_id: users[2].id, course_id: courses[2].id },
    ];

    await UserCourse.bulkCreate(enrollments, { ignoreDuplicates: true });

    console.log('[seed] Dados de desenvolvimento inseridos com sucesso.');
    console.log(`  Usuários : ${users.map((u) => u.email).join(', ')}`);
    console.log(`  Cursos   : ${courses.map((c) => c.name).join(', ')}`);
  },
});
