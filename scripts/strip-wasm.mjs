// ONNX Runtime's WASM files are loaded from jsDelivr at runtime (see engines/ai/worker.ts and
// Transformers.js defaults). Vite still emits local copies, which exceed Cloudflare's 25 MiB
// per-file limit and are never requested, so remove them after the build.
import { readdirSync, rmSync } from 'node:fs';
const dir = 'dist/_astro';
const gone = readdirSync(dir).filter((f) => /^ort-wasm.*\.wasm$/.test(f));
for (const f of gone) rmSync(`${dir}/${f}`);
console.log(`Removed ${gone.length} unused ONNX Runtime WASM files`);
