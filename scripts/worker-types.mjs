import {existsSync} from "node:fs";

// Worker runtime declarations are committed so that type checking stays
// deterministic in restricted environments where Wrangler cannot spawn its
// workerd child process. Regenerate this file intentionally when Worker
// bindings or compatibility flags change, then commit the result.
if(!existsSync("worker-configuration.d.ts")){
  console.error("Missing worker-configuration.d.ts. Run `npx wrangler types worker-configuration.d.ts --include-env false` and commit the generated file.");
  process.exit(1);
}
