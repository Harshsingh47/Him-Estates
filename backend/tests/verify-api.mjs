import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const PORT = 5199;
const BASE_URL = `http://localhost:${PORT}`;

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn("node", ["src/server.js"], {
      cwd: process.cwd(),
      env: { ...process.env, PORT: String(PORT) },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let logs = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`Server startup timeout. Logs:\n${logs}`));
    }, 15000);

    child.stdout.on("data", (chunk) => {
      const text = chunk.toString();
      logs += text;
      if (text.includes("listening on")) {
        clearTimeout(timer);
        resolve(child);
      }
    });

    child.stderr.on("data", (chunk) => {
      logs += chunk.toString();
    });

    child.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}. Logs:\n${logs}`));
    });
  });
}

async function run() {
  const server = await startServer();
  try {
    const endpoints = [
      "/api/health",
      "/api/properties",
      "/api/properties/deodar-crest-luxury-stone-villa-kasauli",
      "/api/categories",
      "/api/locations",
      "/api/settings",
    ];

    for (const ep of endpoints) {
      const res = await fetch(`${BASE_URL}${ep}`);
      assert.equal(res.status, 200, `Expected 200 for ${ep}, got ${res.status}`);
      const json = await res.json();
      assert.equal(json.success, true, `Expected success=true for ${ep}`);
      console.log(`GET ${ep} -> ${res.status} OK`);
    }

    const propsRes = await fetch(`${BASE_URL}/api/properties`);
    const propsText = await propsRes.text();
    assert.equal(
      /sellerContactPhone|sellerContactEmail|"sellerId"/.test(propsText),
      false,
      "Public /api/properties must NOT expose seller private fields"
    );
    console.log("Seller privacy check -> PASSED");

    // Verify protected admin route rejects unauthenticated access with 401
    const adminRes = await fetch(`${BASE_URL}/api/admin/overview`);
    assert.equal(adminRes.status, 401, `Expected 401 on unauthenticated /api/admin/overview, got ${adminRes.status}`);
    console.log("RBAC unauthenticated guard (/api/admin/overview -> 401) -> PASSED");
  } finally {
    server.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
