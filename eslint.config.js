// eslint.config.js
import { FlatCompat } from "eslint-define-config";

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

export default [
  ...compat.extends("@rocketseat/eslint-config/node"),
  ...compat.extends("plugins:vitest-globals/recommended"),
  {
    env: {
      "vitest-globals/env": true,
    },
  },
];
