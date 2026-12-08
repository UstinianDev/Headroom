import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'

export default tseslint.config(
  {
    ignores: [
      'dist',
      'node_modules',
      '.claude',
      '.tmp_img',
      '.tc',
      'eslint.config.js',
      'scripts/**/*.mjs',
      '*.config.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,

      // 设计规则：禁止 Tailwind 默认色板与紫色系，颜色只能来自 DESIGN.md token
      // 颜色检查在 scripts/check-design-tokens.mjs（esquery 正则选择器不支持十六进制类）
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSAnyKeyword',
          message: '禁止 any，用 unknown + 类型守卫。',
        },
        {
          selector: 'DebuggerStatement',
          message: '禁止 debugger。',
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'localStorage', message: '只在 store/storage.ts 中访问持久化。' },
      ],

      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      'max-lines-per-function': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
      'max-params': ['error', 4],
      complexity: ['error', 12],
    },
  },
)
