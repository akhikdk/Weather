import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  /* ----------------------------- */
  /* Ignore build output */
  /* ----------------------------- */
  globalIgnores(['dist']),

  /* ----------------------------- */
  /* App source files */
  /* ----------------------------- */
  {
    files: ['**/*.{js,jsx}'],

    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        'import.meta': 'readonly',
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    settings: {
      react: {
        version: 'detect',
      },
    },

    rules: {
      /* React 17+ JSX transform */
      'react/react-in-jsx-scope': 'off',

      /* Safer unused vars handling */
      'no-unused-vars': [
        'error',
        {
          varsIgnorePattern: '^[A-Z_]',
          argsIgnorePattern: '^_',
        },
      ],

      /* Hooks safety (explicit, even though recommended) */
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },

  /* ----------------------------- */
  /* Node / config files */
  /* ----------------------------- */
  {
    files: ['**/*.config.{js,cjs}', 'vite.config.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
]);
