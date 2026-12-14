# Regras Obrigatórias de Código — Prova 2 Unifaat

Estas regras se aplicam a **todos** os arquivos do projeto, sem exceção: backend (`app/`), frontend (`resources/js/`), utilitários (`utils/`), configs e scripts.

## 1. Apenas ES Modules

- Use exclusivamente `import` e `export`.
- `require()` e `module.exports` são **proibidos** em qualquer arquivo.
- O `package.json` já declara `"type": "module"` — mantenha assim.

```ts
// ✅ correto
import express from 'express';
export const router = express.Router();

// ❌ proibido
const express = require('express');
module.exports = router;
```

## 2. Proibido `else` e `else if`

- Nunca escreva blocos `else` ou `else if`.
- Substitua por **early return** (guard clause) ou **valor padrão**.

```ts
// ✅ early return
function getRole(user: User): string {
  if (!user) return 'guest';
  if (user.isAdmin) return 'admin';
  return 'member';
}

// ❌ proibido
function getRole(user: User): string {
  if (!user) {
    return 'guest';
  } else if (user.isAdmin) {
    return 'admin';
  } else {
    return 'member';
  }
}
```

## 3. Apenas `const` — nunca `var`

- Declare todas as variáveis com `const`.
- Use `let` **somente** quando a reatribuição for estritamente necessária e não houver alternativa funcional.
- `var` é **proibido**.

```ts
// ✅ correto
const port = Number(process.env.PORT ?? 3000);

// ❌ proibido
var port = 3000;
```

## 4. Booleanos com prefixo `isXxx` / `setIsXxx`

- Toda variável ou prop de tipo booleano deve ter nome iniciado em `is`, `has` ou `can`.
- Setters de estado React booleano usam `setIsXxx`.

```ts
// ✅ correto
const [isLoading, setIsLoading] = useState(false);
const isAuthenticated = !!token;
const hasPermission = roles.includes('admin');

// ❌ proibido
const [loading, setLoading] = useState(false);
const authenticated = !!token;
```

## 5. Zero `any` no TypeScript

- O uso de `any` (explícito ou implícito) é **proibido**.
- O `tsconfig.json` já impõe `"strict": true` e `"noImplicitAny": true`.
- Para tipos desconhecidos use `unknown` e faça narrowing antes de operar.

```ts
// ✅ correto
function parse(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim();
}

// ❌ proibido
function parse(raw: any): string {
  return raw.trim();
}
```

## Resumo rápido

| Regra | Permitido | Proibido |
|---|---|---|
| Módulos | `import` / `export` | `require` / `module.exports` |
| Condicionais | early return, valor padrão | `else`, `else if` |
| Declaração | `const` (ou `let` quando inevitável) | `var` |
| Booleanos | `isXxx`, `hasXxx`, `canXxx` | nomes sem prefixo |
| TypeScript | `unknown` + narrowing | `any` |
