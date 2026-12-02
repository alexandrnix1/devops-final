module.exports = [{
  files: ['**/*.js', '**/*.cjs'],
  ignores: ['node_modules/**', 'coverage/**'],
  languageOptions: {
    ecmaVersion: 'latest', sourceType: 'commonjs',
    globals: { console: 'readonly', process: 'readonly', fetch: 'readonly', URL: 'readonly' },
  },
  rules: { 'no-undef': 'error', 'no-unused-vars': 'error', 'no-dupe-keys': 'error', 'eqeqeq': 'error' },
}];
