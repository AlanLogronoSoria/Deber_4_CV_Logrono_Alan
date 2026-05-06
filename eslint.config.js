// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    overrides: [
      {
        files: ['src/shared/**', 'src/entities/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              patterns: ['@features/*', '@pages/*', 'features/*', 'pages/*']
            }
          ]
        }
      }
    ],
  },
]);
