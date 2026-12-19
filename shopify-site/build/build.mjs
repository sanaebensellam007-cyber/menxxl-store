import * as esbuild from "esbuild";
import path from "node:path";
const SRC = process.env.UF_SRC || "/home/user/menxxl-store/src";
const shim = {
  name: "shims",
  setup(b) {
    b.onResolve({ filter: /^next\/image$/ }, () => ({ path: path.resolve("src/next-image.tsx") }));
    b.onResolve({ filter: /express-pay$/ }, () => ({ path: path.resolve("src/express-pay.tsx") }));
    b.onResolve({ filter: /^@\/store\/ui-real$/ }, () => ({ path: SRC + "/store/ui.tsx" }));
    b.onResolve({ filter: /(^|\/)ui$/ }, (a) => (a.importer.endsWith("ui-shim.tsx") ? undefined : { path: path.resolve("src/ui-shim.tsx") }));
    b.onResolve({ filter: /^@\// }, async (a) => {
      const r = await b.resolve("./" + a.path.slice(2), { resolveDir: SRC, kind: a.kind });
      return r;
    });
    b.onResolve({ filter: /^(react|react-dom|scheduler)(\/.*)?$/ }, async (a) => {
      if (a.pluginData === "x") return;
      return b.resolve(a.path, { resolveDir: "/home/user/menxxl-store", kind: a.kind, pluginData: "x" });
    });
  },
};
const common = { bundle: true, jsx: "automatic", plugins: [shim], define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SITE_URL": '"https://wearunfelt.com"', "process.env.UF_SHOPIFY": '"1"' }, logLevel: "warning" };
await esbuild.build({ ...common, entryPoints: ["src/ssr.tsx"], platform: "node", format: "cjs", outfile: "/tmp/ssr.cjs" });
await esbuild.build({ ...common, entryPoints: ["src/client.tsx"], platform: "browser", format: "iife", target: "es2019", minify: true, outfile: "out/unfelt-app.js" });
console.log("built");
