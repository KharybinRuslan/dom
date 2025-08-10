// eslint.config.js
import js from '@eslint/js'
import globals from 'globals'
import prettierPlugin from 'eslint-plugin-prettier' // не "recommended", а сам плагин
import prettierConfig from 'eslint-config-prettier'
import { defineConfig } from 'eslint/config'

export default defineConfig([
    {
        files: ['**/*.{js,mjs,cjs}'],
        languageOptions: {
            globals: globals.browser,
        },
        plugins: {
            prettier: prettierPlugin, // подключаем сам плагин
        },
        rules: {
            ...js.configs.recommended.rules,
            ...prettierPlugin.configs.recommended.rules, // добавляем recommended-правила плагина
        },
    },
    {
        files: ['**/*.{js,mjs,cjs}'],
        name: 'disable-eslint-formatting',
        rules: {
            ...prettierConfig.rules, // отключаем правила конфликтующие с Prettier
        },
    },
])
