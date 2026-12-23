const firebaseRulesMod = require('@firebase/eslint-plugin-security-rules');
const firebaseRulesPlugin = firebaseRulesMod.default || firebaseRulesMod;
const rec = firebaseRulesPlugin.configs['flat/recommended'];

module.exports = [
  {
    ignores: ['dist/**/*', 'public/**/*', 'node_modules/**/*']
  },
  ...(Array.isArray(rec) ? rec : [rec])
];
