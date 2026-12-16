import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';

export default defineConfig([
    {
        files: ['src/**/*.js'],
        plugins: { js },
        extends: ['js/recommended'],
        languageOptions: {
            globals: globals.node
        },
        rules: {
            'no-unused-vars': 'error',
            'no-undef': 'error'
        }
    }
]);
