module.exports = {
  env: {
    browser: true,
    es2022: true,
  },
  extends: [
    'airbnb',
    'airbnb/hooks',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  rules: {
    'linebreak-style': 'off',
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'import/extensions': ['error', 'ignorePackages', { js: 'always', jsx: 'always' }],
    'jsx-a11y/label-has-associated-control': ['error', { assert: 'either' }],
    camelcase: ['error', { properties: 'never', ignoreDestructuring: true }],
    'import/no-extraneous-dependencies': [
      'error',
      { devDependencies: ['vite.config.js'] },
    ],
  },
  overrides: [
    {
      files: ['vite.config.js'],
      rules: {
        'import/no-unresolved': ['error', { ignore: ['^vite$', '^@vitejs/plugin-react$'] }],
      },
    },
  ],
};
