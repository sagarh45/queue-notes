import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Loader2, Terminal, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Reveal } from "./Reveal";
import { CodeEditor } from "./CodeEditor";
import { runC } from "../lib/runner";
import { LINEAR_CODE, CIRCULAR_CODE, PRIORITY_CODE, DEQUE_CODE } from "../lib/content";

const SAMPLES = [
  { key: "linear", label: "Linear Queue", code: LINEAR_CODE },
  { key: "circular", label: "Circular Queue", code: CIRCULAR_CODE },
  { key: "priority", label: "Priority Queue", code: PRIORITY_CODE },
  { key: "deque", label: "Deque (not in syllabus)", code: DEQUE_CODE },
];

const FLOWS = {
  linear: {
    choicePrompt: "Enter your choice: ",
    exitChoice: 5,
    valueChoices: { 1: "Enter value: " },
  },
  circular: {
    choicePrompt: "Enter your choice: ",
    exitChoice: 4,
    valueChoices: { 1: "Enter value: " },
  },
  priority: {
    choicePrompt: "Enter your choice: ",
    exitChoice: 4,
    valueChoices: { 1: "Enter data and priority: " },
    valueNeedsTwoInts: true,
  },
  deque: {
    choicePrompt: "Enter your choice: ",
    exitChoice: 6,
    valueChoices: { 1: "Enter value: ", 2: "Enter value: " },
  },
};

const allPrompts = (flow) => [
  flow.choicePrompt,
  ...Object.values(flow.valueChoices || {}),
].map((p) => p.trim());

const isPromptLine = (text, flow) => {
  const t = (text || "").trim();
  if (!t) return false;
  return allPrompts(flow).some(
    (p) => t === p || t.endsWith(p) || t === p.replace(/:\s*$/, "")
  );
};

/** Drop trailing prompt-only lines so we can render a live inline input instead. */
const stripTrailingPrompt = (log, flow) => {
  const out = [...log];
  while (out.length) {
    const last = out[out.length - 1];
    if (last.kind === "out" && !(last.text || "").trim()) {
      out.pop();
      continue;
    }
    if (last.kind === "out" && isPromptLine(last.text, flow)) {
      out.pop();
      break;
    }
    break;
  }
  return out;
};

const toLog = (text) =>
  (text || "")
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => ({ kind: "out", text: line }));

/**
 * We append Exit to stdin so the remote C program can terminate.
 * That makes the last lines look like the user typed the exit number.
 * Strip that synthetic exit from the display when the session continues.
 */
const stripSyntheticExit = (text, flow) => {
  const exit = String(flow.exitChoice);
  const lines = (text || "").replace(/\r/g, "").split("\n");
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (!lines.length) return text || "";

  const last = lines[lines.length - 1].trim();
  // e.g. "Enter your choice: 4" or "Enter choice: 0"
  const exitEcho = new RegExp(
    `^(Enter your choice|Enter choice)\\s*:\\s*${exit}\\s*$`,
    "i"
  );
  if (exitEcho.test(last)) {
    lines.pop();
    // Keep a clean trailing prompt for the live input line (UI adds the input)
    lines.push(flow.choicePrompt.replace(/\s*$/, " "));
  }
  return lines.join("\n");
};

export const CodePlayground = () => {
  const [active, setActive] = useState("linear");
  const [code, setCode] = useState(SAMPLES[0].code);
  const [running, setRunning] = useState(false);
  const [session, setSession] = useState(null);
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);
  const logEndRef = useRef(null);
  const codeRef = useRef(code);
  codeRef.current = code;

  const flow = FLOWS[active] || FLOWS.linear;

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [session?.log, draft, running]);

  useEffect(() => {
    if (session && !session.done && !running) inputRef.current?.focus();
  }, [session, running]);

  const loadSample = (s) => {
    setActive(s.key);
    setCode(s.code);
    setSession(null);
    setDraft("");
  };

  const runWithLines = async (lines, { end = false } = {}) => {
    const stdinLines = end ? lines : [...lines, String(flow.exitChoice)];
    const stdin = stdinLines.join("\n") + "\n";
    return runC(codeRef.current, stdin);
  };

  const startSession = async () => {
    if (running) return;
    setDraft("");
    setRunning(true);
    try {
      const r = await runWithLines([], { end: false });
      if (r.compilerError && !r.programOutput) {
        setSession({
          phase: "choice",
          lines: [],
          done: true,
          log: [{ kind: "err", text: "Compilation failed:" }, ...toLog(r.compilerError)],
        });
        toast.error("Compilation failed");
        return;
      }
      setSession({
        phase: "choice",
        lines: [],
        done: false,
        log: toLog(stripSyntheticExit(r.programOutput || "Program ready.", flow)),
      });
    } catch (e) {
      setSession({
        phase: "choice",
        lines: [],
        done: true,
        log: [{ kind: "err", text: e.message }],
      });
      toast.error("Could not run", { description: e.message });
    } finally {
      setRunning(false);
    }
  };

  const applyRunResult = (r, lines, { end }) => {
    if (r.compilerError && !r.programOutput) {
      setSession({
        phase: "choice",
        lines,
        done: true,
        log: [{ kind: "err", text: "Compilation failed:" }, ...toLog(r.compilerError)],
      });
      toast.error("Compilation failed");
      return;
    }
    const rawOut = end
      ? r.programOutput
      : stripSyntheticExit(r.programOutput || "", flow);
    const log = toLog(rawOut);
    if (r.programError) log.push({ kind: "err", text: r.programError });
    if (end) {
      log.push({ kind: "hint", text: "// Program exited. Press Compile & Run to start again." });
      setSession({ phase: "choice", lines, done: true, log });
      toast.success("Program finished");
    } else {
      setSession({ phase: "choice", lines, done: false, log });
    }
  };

  const executeStep = async (lines, { end = false } = {}) => {
    setRunning(true);
    setDraft("");
    try {
      const r = await runWithLines(lines, { end });
      applyRunResult(r, lines, { end });
    } catch (e) {
      setSession({
        phase: "choice",
        lines,
        done: true,
        log: [{ kind: "err", text: e.message }],
      });
      toast.error("Could not run", { description: e.message });
    } finally {
      setRunning(false);
    }
  };

  const currentPrompt =
    session?.phase === "value"
      ? flow.valueChoices[session.choice] || "Enter value: "
      : flow.choicePrompt;

  const submitInput = async () => {
    if (!session || session.done || running) return;
    const raw = draft.trim();
    if (raw === "") return;
    setDraft("");

    const base = stripTrailingPrompt(session.log, flow);

    if (session.phase === "choice") {
      const choice = parseInt(raw, 10);
      if (Number.isNaN(choice)) {
        setSession({
          ...session,
          log: [
            ...base,
            { kind: "filled", prompt: flow.choicePrompt, value: raw },
            { kind: "err", text: "Invalid choice — enter a number." },
            { kind: "out", text: flow.choicePrompt },
          ],
        });
        return;
      }

      const nextLines = [...session.lines, String(choice)];

      if (choice === flow.exitChoice) {
        await executeStep(nextLines, { end: true });
        return;
      }

      const valuePrompt = flow.valueChoices[choice];
      if (valuePrompt) {
        setSession({
          phase: "value",
          choice,
          lines: nextLines,
          done: false,
          log: [
            ...base,
            { kind: "filled", prompt: flow.choicePrompt, value: raw },
            { kind: "out", text: valuePrompt },
          ],
        });
        return;
      }

      await executeStep(nextLines, { end: false });
      return;
    }

    // value phase
    if (flow.valueNeedsTwoInts) {
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length < 2 || parts.slice(0, 2).some((p) => Number.isNaN(parseInt(p, 10)))) {
        setSession({
          ...session,
          log: [
            ...base,
            { kind: "filled", prompt: currentPrompt, value: raw },
            { kind: "err", text: "Enter two numbers: data and priority (e.g. 10 1)" },
            { kind: "out", text: currentPrompt },
          ],
        });
        return;
      }
    } else if (Number.isNaN(parseInt(raw, 10))) {
      setSession({
        ...session,
        log: [
          ...base,
          { kind: "filled", prompt: currentPrompt, value: raw },
          { kind: "err", text: "Enter a numeric value." },
          { kind: "out", text: currentPrompt },
        ],
      });
      return;
    }

    await executeStep([...session.lines, raw], { end: false });
  };

  const resetSample = () => {
    const s = SAMPLES.find((x) => x.key === active);
    setCode(s.code);
    setSession(null);
    setDraft("");
  };

  const showInput = session && !session.done && !running;
  const history = showInput ? stripTrailingPrompt(session.log || [], flow) : session?.log || [];

  return (
    <section id="playground" className="relative border-t border-ink bg-white">
      <div className="mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-32">
        <Reveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-electric">Live Compiler</span>
              <h2 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-ink sm:text-5xl md:text-6xl">
                Run C, right here.
              </h2>
            </div>
            <p className="max-w-sm font-sans text-base leading-relaxed text-ink">
              Type next to <span className="font-mono text-electric">Enter your choice:</span> in the
              terminal — same as a real C console. Exit with {flow.exitChoice}.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <div className="flex flex-wrap gap-3" data-testid="playground-samples">
            {SAMPLES.map((s) => (
              <button
                key={s.key}
                onClick={() => loadSample(s)}
                data-testid={`playground-sample-${s.key}`}
                className={`border px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.15em] transition-colors ${
                  active === s.key
                    ? "border-electric bg-electric text-white"
                    : "border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal delay={0.05}>
            <div className="flex flex-col gap-4">
              <div className="border border-ink bg-white">
                <div className="flex items-center gap-2 border-b border-ink/15 px-4 py-3 text-ink">
                  <Terminal size={15} />
                  <span className="font-mono text-xs uppercase tracking-[0.15em]">main.c</span>
                </div>
                <CodeEditor value={code} onChange={setCode} testId="playground-code" height={520} />
              </div>

              <div className="flex flex-wrap gap-3">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={startSession}
                  disabled={running}
                  data-testid="playground-run"
                  className="flex items-center gap-2 bg-enqueue px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {running ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
                  {running ? "Running…" : session && !session.done ? "Restart" : "Compile & Run"}
                </motion.button>
                <button
                  onClick={resetSample}
                  data-testid="playground-reset"
                  className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-white"
                >
                  <RotateCcw size={15} /> Reset Code
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex h-full min-h-[520px] flex-col border border-ink bg-white">
              <div className="flex items-center justify-between border-b border-ink/15 px-4 py-3 text-ink">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-dequeue" />
                  <span className="h-2.5 w-2.5 rounded-full bg-signal" />
                  <span className="h-2.5 w-2.5 rounded-full bg-enqueue" />
                  <span className="ml-2 font-mono text-xs uppercase tracking-[0.15em]">Output · Terminal</span>
                </div>
                {session && !session.done && (
                  <button
                    type="button"
                    onClick={() => {
                      setSession(null);
                      setDraft("");
                    }}
                    className="font-mono text-[10px] uppercase tracking-[0.15em] text-ink hover:text-ink"
                  >
                    Stop
                  </button>
                )}
              </div>

              <div
                className="flex-1 cursor-text overflow-auto p-4 font-mono text-[13px] leading-6"
                data-testid="playground-output"
                onClick={() => showInput && inputRef.current?.focus()}
              >
                <AnimatePresence mode="wait">
                  {!session && !running ? (
                    <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-ink">
                      // Press Compile &amp; Run, then type beside the prompt in this terminal.
                    </motion.p>
                  ) : (
                    <motion.div key="term" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {running && (
                        <div className="mb-3 flex items-center gap-2 text-ink">
                          <Loader2 size={14} className="animate-spin" /> Executing on remote GCC…
                        </div>
                      )}

                      {history.map((row, i) => {
                        if (row.kind === "filled") {
                          return (
                            <div key={i} className="whitespace-pre-wrap text-ink">
                              {row.prompt}
                              <span className="text-electric">{row.value}</span>
                            </div>
                          );
                        }
                        return (
                          <div
                            key={i}
                            className={
                              row.kind === "err"
                                ? "text-dequeue"
                                : row.kind === "hint"
                                  ? "mt-2 text-ink"
                                  : "whitespace-pre-wrap text-ink"
                            }
                          >
                            {row.text || "\u00A0"}
                          </div>
                        );
                      })}

                      {/* Inline prompt — type right after "Enter your choice:" */}
                      {showInput && (
                        <div className="flex min-h-[1.5rem] flex-wrap items-baseline">
                          <span className="shrink-0 whitespace-pre text-ink">{currentPrompt}</span>
                          <input
                            ref={inputRef}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                submitInput();
                              }
                            }}
                            data-testid="playground-stdin"
                            spellCheck={false}
                            autoComplete="off"
                            className="min-w-[3ch] flex-1 border-0 bg-transparent p-0 font-mono text-[13px] leading-6 text-electric caret-electric outline-none"
                            style={{ width: `${Math.max(3, draft.length + 1)}ch` }}
                          />
                        </div>
                      )}

                      <div ref={logEndRef} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
