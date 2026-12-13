/**
 * The compiled module, as an untyped module.
 *
 * `www/vtherm-climate-replication.js` is the artifact the bundler emits, not
 * TypeScript source, so it ships no declarations. Importing it from a test is
 * deliberate (see `bundle.test.ts`), and without this the compiler refuses the
 * import instead of checking the test around it. The declaration covers exactly
 * that one file, so every other import stays typed.
 */
declare module "*vtherm-climate-replication.js";
