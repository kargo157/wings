import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import json from '@eslint/json';
import markdown from '@eslint/markdown';
import css from '@eslint/css';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    ignores: ['node_modules/**', 'dist/**', 'package-lock.json', 'src/api/generated/**', 'src/api/docs/**', '.agents/**', '.claude/**'],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    plugins: {
      js,
      react: pluginReact,
    },
    extends: ['js/recommended', pluginReact.configs.flat.recommended],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      quotes: ['error', 'single', { 'avoidEscape': true, 'allowTemplateLiterals': true }],
      'jsx-quotes': ['error', 'prefer-single'],
      semi: ['error', 'always'],                           // require semicolons
      'no-multiple-empty-lines': ['error', { max: 1 }],    // no extra blank lines
      // indent: ['error', 'tab', { SwitchCase: 1 }],         // use tabs
      'arrow-body-style': ['error', 'as-needed'],          // concise arrow functions
      'prefer-const': 'error',                             // prefer const
      'no-var': 'error',                                   // disallow var
      eqeqeq: ['error', 'always'],                         // enforce ===
      curly: ['error', 'all'],                             // enforce { } always
      'object-curly-spacing': ['error', 'always'],         // spaces inside { }
      'array-bracket-spacing': ['error', 'never'],         // no spaces inside []
      'comma-dangle': ['error', 'always-multiline'],       // trailing commas in multiline
      'react/self-closing-comp': 'error',                  // self-close empty components
      'react/jsx-tag-spacing': ['error', { beforeSelfClosing: 'always' }],
      'react/display-name': 'off',                         // disable for ESLint 9 compatibility
      'react/prop-types': 'off',                           // disable for TypeScript (use TS types instead)
      'no-console': ['warn', { allow: ['warn', 'error'] }],// only allow console.warn/error
      'react/react-in-jsx-scope': 'off',
    },
    settings: {
      react: { version: 'detect' },
    },
  },

  // TypeScript rules
  tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'react/no-unescaped-entities': 'off',
      'no-empty': 'off',
    },
  },

  // JSON
  { files: ['**/*.json'], plugins: { json }, language: 'json/json', extends: ['json/recommended'] },
  { files: ['**/*.jsonc'], plugins: { json }, language: 'json/jsonc', extends: ['json/recommended'] },
  { files: ['**/*.json5'], plugins: { json }, language: 'json/json5', extends: ['json/recommended'] },

  // Markdown (optional)
  { files: ['**/*.md'], plugins: { markdown }, language: 'markdown/gfm', extends: ['markdown/recommended'] },

  // CSS
  {
    files: ['**/*.css'],
    plugins: { css },
    language: 'css/css',
    extends: ['css/recommended'],
    rules: {
      'css/no-important': 'off',
      'css/use-baseline': 'off',
    },
  },
]);
