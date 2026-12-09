import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const PURE = ['packages/shared/**', 'packages/game-core/**', 'packages/game-content/**'];

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', 'playwright-report/**', 'test-results/**', 'coverage/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // Architecture boundary: simulation and content stay engine- and platform-agnostic.
    files: PURE,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['phaser', '@tks/game-engine', '@tks/game-ui', '@tks/platform-adapter', '@tks/game-assets'],
              message: 'game-core/content/shared must not depend on rendering, UI or platform code.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
