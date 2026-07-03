import { join } from "path";
import { readFileSync, writeFileSync, existsSync } from "fs";

const PORT = 3000;
const DIST_DIR = join(import.meta.dir, "dist");
const DB_FILE = join(import.meta.dir, "waitlist.json");

// Simple JSON-based persistence
function getWaitlist() {
  if (!existsSync(DB_FILE)) return [];
  try {
    return JSON.parse(readFileSync(DB_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveWaitlist(list) {
  writeFileSync(DB_FILE, JSON.stringify(list, null, 2));
}

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    // API waitlist signup
    if (req.method === "POST" && url.pathname === "/api/waitlist") {
      try {
        const { email } = await req.json();
        if (!email || !email.includes("@")) {
          return new Response(JSON.stringify({ error: "Invalid email address." }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const list = getWaitlist();
        
        // Check for duplicates
        if (list.some((e) => e.email === email)) {
          return new Response(JSON.stringify({ error: "This email is already registered on our waitlist!" }), {
            status: 409,
            headers: { "Content-Type": "application/json" },
          });
        }

        // Add to waitlist
        list.push({ email, signedUpAt: new Date().toISOString() });
        saveWaitlist(list);

        const memberNumber = 1024 + list.length;

        return new Response(JSON.stringify({ success: true, count: list.length, memberNumber }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "Internal server error." }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // Serve static files from dist directory
    let filePath = url.pathname;
    if (filePath === "/") filePath = "/index.html";
    
    const file = Bun.file(join(DIST_DIR, filePath));
    if (await file.exists()) {
      return new Response(file);
    }

    // Fallback to index.html for React SPA routing
    const indexFile = Bun.file(join(DIST_DIR, "index.html"));
    if (await indexFile.exists()) {
      return new Response(indexFile);
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Cove server running on public port ${PORT}`);