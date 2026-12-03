import Ajv from "ajv/dist/2020.js";
import YAML from "yaml";
import fs from "node:fs/promises";
const response = await fetch("https://render.com/schema/render.yaml.json", {
  signal: AbortSignal.timeout(30000),
});
if (!response.ok)
  throw new Error(
    "Cannot retrieve the official Render schema: " + response.status,
  );
const schema = await response.json();
const validate = new Ajv({
  allErrors: true,
  strict: false,
  validateFormats: false,
}).compile(schema);
if (!validate(YAML.parse(await fs.readFile("render.yaml", "utf8")))) {
  console.error(validate.errors);
  process.exitCode = 1;
} else console.log("Render Blueprint passes the current official JSON schema.");
