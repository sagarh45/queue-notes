// Real online C compiler via the Wandbox public API (keyless, CORS-enabled).
// Docs: https://github.com/melpon/wandbox/blob/master/kennel/API.md

const WANDBOX_URL = "https://wandbox.org/api/compile.json";
const COMPILER = "gcc-13.2.0-c";

// Compiles + runs C source with optional stdin. Returns a normalized result.
export async function runC(code, stdin = "") {
  if (!code || !code.trim()) throw new Error("Enter some C source code first.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  let res;
  try {
    res = await fetch(WANDBOX_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        code,
        compiler: COMPILER,
        stdin,
        options: "warning",
        save: false,
      }),
    });
  } catch (e) {
    if (e.name === "AbortError") throw new Error("Compilation timed out. Please try again.");
    throw new Error("Network error reaching the compiler service.");
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) throw new Error(`Compiler service error (HTTP ${res.status}).`);

  const data = await res.json();
  return {
    status: data.status, // "0" success, non-zero = runtime/exit code
    compilerError: data.compiler_error || "",
    programOutput: data.program_output || "",
    programError: data.program_error || "",
    compiler: COMPILER,
  };
}
