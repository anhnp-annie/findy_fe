import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { configs, plugins, rules } from 'eslint-config-airbnb-extended';
import prettierConfig from 'eslint-config-prettier';

const jsConfig = [
  { name: 'js/config', ...js.configs.recommended },
  plugins.stylistic,
  plugins.importX,
  ...configs.base.recommended,
  rules.base.importsStrict,
];

const nextConfig = [
  plugins.react,
  plugins.reactHooks,
  plugins.reactA11y,
  plugins.next,
  ...configs.next.recommended,
  rules.react.strict,
];

const typescriptConfig = [
  plugins.typescriptEslint,
  ...configs.base.typescript,
  rules.typescript.typescriptEslintStrict,
  ...configs.next.typescript,
];

const projectRules = {
  name: 'project/rules',
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true }],
    'no-console': 'error',
    // React 19's ReactNode includes Promise, so this rule's autofix wrongly makes render callbacks async.
    '@typescript-eslint/promise-function-async': 'off',
    'react/jsx-fragments': ['error', 'syntax'],
    // `const [value] = useState(() => init)` is the idiomatic way to keep a lazily-created instance.
    'react/hook-use-state': 'off',
    'no-void': ['error', { allowAsStatement: true }],
    'import-x/prefer-default-export': 'off',
    'import-x/no-default-export': 'off',
    'react/require-default-props': 'off',
    'react/jsx-props-no-spreading': 'off',
    // Return types of components / TanStack helpers are inferred; params stay typed via `strict`.
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    'jsx-a11y/label-has-associated-control': ['error', { assert: 'either' }],
    '@typescript-eslint/naming-convention': [
      'error',
      { selector: 'interface', format: ['PascalCase'], prefix: ['I'] },
      { selector: 'enum', format: ['PascalCase'], prefix: ['E'] },
    ],
  },
};

/** Type-aware rules: only for TypeScript files (they need the TS program). */
const typedRules = {
  name: 'project/typed-rules',
  files: ['**/*.ts', '**/*.tsx'],
  rules: {
    '@typescript-eslint/no-deprecated': 'error',
  },
};

const testRules = {
  name: 'project/tests',
  files: [
    '**/*.test.ts',
    '**/*.test.tsx',
    'jest.setup.ts',
    'src/test-utils/**',
    'e2e/**',
    'playwright.config.ts',
  ],
  rules: {
    'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
  },
};

/** shadcn/ui components are generated (`npx shadcn add`): relax style-only rules so updates stay clean. */
const shadcnUi = {
  name: 'project/shadcn-ui',
  files: ['src/components/ui/**/*.tsx'],
  rules: {
    'react/function-component-definition': 'off',
    'react/jsx-sort-props': 'off',
    'react/jsx-no-leaked-render': 'off',
    'react/no-array-index-key': 'off',
    'jsx-a11y/label-has-associated-control': 'off',
    'import-x/no-namespace': 'off',
    'import-x/order': 'off',
  },
};

const nodeScripts = {
  name: 'project/node-scripts',
  files: ['scripts/**/*.mjs'],
  languageOptions: { globals: { console: 'readonly', process: 'readonly' } },
  rules: { 'no-console': 'off' },
};

const configFiles = {
  name: 'project/config-files',
  files: ['*.config.ts', '*.config.mjs', '*.config.js'],
  rules: {
    'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
  },
};

export default defineConfig([
  globalIgnores(['.next/**', 'out/**', 'build/**', 'coverage/**', 'next-env.d.ts', '.claude/**']),
  ...jsConfig,
  ...nextConfig,
  ...typescriptConfig,
  projectRules,
  typedRules,
  testRules,
  configFiles,
  nodeScripts,
  shadcnUi,
  prettierConfig,
]);
