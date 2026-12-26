// The layer rules below are the architecture. Fix the import, not the rule.
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import boundaries from "eslint-plugin-boundaries";

const layer = (type) => ({ element: { type } });
const to = (...types) => types.map((type) => ({ to: layer(type) }));
const packages = (...names) => ({
  to: {
    module: {
      origin: ["external", "core"],
      source: names.flatMap((name) => [name, `${name}/**`]),
    },
  },
});

export default [
  { ignores: [".next/**", "node_modules/**", "coverage/**", "var/**", "next-env.d.ts"] },
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.mjs"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaVersion: 2022, sourceType: "module" },
    },
    plugins: { "@typescript-eslint": tsPlugin, boundaries },
    settings: {
      "import/resolver": { typescript: { alwaysTryTypes: true } },
      // The first matching pattern wins, so `composition` comes before `app`.
      "boundaries/elements": [
        { type: "domain", pattern: "src/domain/**" },
        { type: "application", pattern: "src/application/**" },
        { type: "infrastructure", pattern: "src/infrastructure/**" },
        { type: "composition", pattern: "src/app/_composition/**" },
        { type: "app", pattern: "src/app/**" },
        { type: "scripts", pattern: "scripts/**" },
        { type: "tests", pattern: "tests/**" },
      ],
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "boundaries/no-unknown-dependencies": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: true,
          policies: [
            // npm and Node packages are allowed, unless a layer is refused them further down.
            { allow: { to: { module: { origin: ["external", "core"] } } } },
            { from: layer("domain"), allow: to("domain") },
            { from: layer("application"), allow: to("domain", "application") },
            {
              from: layer("infrastructure"),
              allow: to("domain", "application", "infrastructure"),
            },
            // The one place in `app` that may see `infrastructure`.
            {
              from: layer("composition"),
              allow: to("domain", "application", "infrastructure", "composition"),
            },
            { from: layer("app"), allow: to("domain", "application", "composition", "app") },
            {
              from: layer("scripts"),
              allow: to("domain", "application", "infrastructure", "scripts"),
            },
            {
              from: layer("tests"),
              allow: to("domain", "application", "infrastructure", "scripts", "tests"),
            },
            {
              from: layer("domain"),
              disallow: packages("next", "react", "react-dom", "drizzle-orm", "better-sqlite3"),
            },
            {
              from: layer("application"),
              disallow: packages("next", "react", "react-dom", "drizzle-orm", "better-sqlite3"),
            },
            { from: layer("app"), disallow: packages("drizzle-orm", "better-sqlite3") },
          ],
        },
      ],
    },
  },
];
