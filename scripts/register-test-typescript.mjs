import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { registerHooks } from "node:module";
const ts = createRequire(import.meta.url)("typescript");

const root = process.cwd();
registerHooks({
  resolve(specifier, context, next) {
    if(specifier==="next/server"||specifier==="next/headers")return next(specifier+".js",context);
    if (specifier.startsWith(".") && context.parentURL && !path.extname(specifier)) {
      const base = fileURLToPath(new URL(specifier, context.parentURL));
      for (const extension of [".ts", ".tsx", ".mjs"]) {
        if (fs.existsSync(base + extension)) return next(pathToFileURL(base + extension).href, context);
      }
    }
    if (specifier.startsWith("@/")) {
      const target = path.join(root, "src", specifier.slice(2));
      const resolved = fs.existsSync(target) ? target : target + (fs.existsSync(target + ".ts") ? ".ts" : ".tsx");
      return next(pathToFileURL(resolved).href, context);
    }
    // Node already resolves package exports and ordinary relative imports.
    // Calling require.resolve here re-enters this same hook on a missing file,
    // hiding the useful module error behind infinite recursion.
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith("file:") && /\.tsx?$/.test(url) && fileURLToPath(url).startsWith(root)) {
      return { format: "module", shortCircuit: true, source: ts.transpileModule(fs.readFileSync(fileURLToPath(url), "utf8"), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022, jsx: ts.JsxEmit.ReactJSX },
      }).outputText };
    }
    return next(url, context);
  },
});
