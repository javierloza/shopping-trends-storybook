// Lenient Conventional Commits check: only the type prefix and a non-empty
// description are enforced. Intentionally does not extend any preset.
module.exports = {
  rules: {
    'type-empty': [2, 'never'],
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'],
    ],
    'subject-empty': [2, 'never'],
  },
};
