import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Minus, RotateCcw, Play } from "lucide-react";
import { Reveal } from "./Reveal";
import { ShareBar } from "./StepShare";

const MAX = 6;
const RADIUS = 78;
const rand = () => Math.floor(Math.random() * 90 + 10);

const DEMO_OPS = [
  ...[10, 20, 30, 40, 50, 60].map((v) => ({ t: "e", v })),
  { t: "d" }, { t: "d" }, { t: "d" },
  { t: "e", v: 70 }, { t: "e", v: 80 }, { t: "e", v: 90 },
];

const simulateDemo = () => {
  let ls = Array(MAX).fill(null), lf = -1, lr = -1, lFails = 0;
  let cs = Array(MAX).fill(null), cf = -1, cr = -1, cc = 0;
  const steps = [];
  DEMO_OPS.forEach((op) => {
    ls = [...ls]; cs = [...cs];
    let lMsg, cMsg;
    if (op.t === "e") {
      if (lr === MAX - 1) {
        lFails += 1;
        lMsg = `✗ OVERFLOW — rejected ${op.v}. ${lf > 0 ? lf : 0} freed slot(s) can't be reused.`;
      } else {
        const r = lr + 1; ls[r] = op.v; lr = r; if (lf === -1) lf = 0;
        lMsg = `✓ Enqueued ${op.v} at [${r}].`;
      }
      if (cc === MAX) {
        cMsg = `✗ Full — rejected ${op.v}.`;
      } else {
        const r = cr === -1 ? 0 : (cr + 1) % MAX;
        cs[r] = op.v; cr = r; if (cf === -1) cf = 0; cc += 1;
        cMsg = `✓ Enqueued ${op.v} at [${r}]${r === 0 && cc > 1 ? " — wrapped, slot reused!" : ""}.`;
      }
    } else {
      if (lf === -1) lMsg = "✗ Underflow.";
      else {
        const rem = ls[lf]; ls[lf] = null; const old = lf;
        let f = lf + 1; if (f > lr) { f = -1; lr = -1; }
        lf = f;
        lMsg = `✓ Dequeued ${rem} from [${old}] — slot now wasted.`;
      }
      if (cc === 0) cMsg = "✗ Underflow.";
      else {
        const rem = cs[cf]; cs[cf] = null; const old = cf;
        if (cf === cr) { cf = -1; cr = -1; } else cf = (cf + 1) % MAX;
        cc -= 1;
        cMsg = `✓ Dequeued ${rem} from [${old}] — slot reusable.`;
      }
    }
    steps.push({ ls, lf, lr, lFails, cs, cf, cr, cc, lMsg, cMsg });
  });
  return steps;
};

const WASTE_STRIPES = {
  backgroundImage: "repeating-linear-gradient(45deg, rgba(255,42,0,0.18) 0 6px, transparent 6px 12px)",
};

const hydrate = () => {
  try {
    const raw = new URLSearchParams(window.location.search).get("compare");
    if (!raw) return null;
    const [l, c] = raw.split("~");
    const [lc, lfS, lrS, failsS] = l.split(";");
    const [cc, cfS, crS] = c.split(";");
    const ls = lc.split(",").map((x) => (x === "_" ? null : parseInt(x, 10)));
    const cs = cc.split(",").map((x) => (x === "_" ? null : parseInt(x, 10)));
    if (ls.length !== MAX || cs.length !== MAX) return null;
    return {
      ls, lf: parseInt(lfS, 10), lr: parseInt(lrS, 10), lFails: parseInt(failsS, 10),
      cs, cf: parseInt(cfS, 10), cr: parseInt(crS, 10), cc: cs.filter((v) => v !== null).length,
    };
  } catch {
    return null;
  }
};
const SHARED = hydrate();

export const CompareMode = () => {
  const shareRef = useRef(null);
  const [lSlots, setLSlots] = useState(SHARED ? SHARED.ls : Array(MAX).fill(null));
  const [lf, setLf] = useState(SHARED ? SHARED.lf : -1);
  const [lr, setLr] = useState(SHARED ? SHARED.lr : -1);
  const [lFails, setLFails] = useState(SHARED ? SHARED.lFails : 0);
  const [lMsg, setLMsg] = useState(SHARED ? "Loaded shared comparison — state restored from the link." : "Waiting for operations…");

  const [cSlots, setCSlots] = useState(SHARED ? SHARED.cs : Array(MAX).fill(null));
  const [cf, setCf] = useState(SHARED ? SHARED.cf : -1);
  const [cr, setCr] = useState(SHARED ? SHARED.cr : -1);
  const [cCount, setCCount] = useState(SHARED ? SHARED.cc : 0);
  const [cMsg, setCMsg] = useState(SHARED ? "Loaded shared comparison — state restored from the link." : "Waiting for operations…");

  const [input, setInput] = useState("");
  const [demoRunning, setDemoRunning] = useState(false);
  const demoTimer = useRef(null);
  useEffect(() => () => clearInterval(demoTimer.current), []);

  const enqueueBoth = () => {
    let value;
    if (input.trim() !== "") {
      const parsed = parseInt(input, 10);
      if (isNaN(parsed) || parsed < 0 || parsed > 999) return;
      value = parsed;
    } else {
      value = rand();
    }
    setInput("");
    if (lr === MAX - 1) {
      setLFails((n) => n + 1);
      setLMsg(`✗ OVERFLOW — rejected ${value}. ${lf > 0 ? lf : 0} freed slot(s) can't be reused.`);
    } else {
      const next = [...lSlots];
      const r = lr + 1;
      next[r] = value;
      setLSlots(next); setLr(r); if (lf === -1) setLf(0);
      setLMsg(`✓ Enqueued ${value} at [${r}].`);
    }
    if (cCount === MAX) {
      setCMsg(`✗ Full — rejected ${value}.`);
    } else {
      const r = cr === -1 ? 0 : (cr + 1) % MAX;
      const next = [...cSlots];
      next[r] = value;
      setCSlots(next); setCr(r); if (cf === -1) setCf(0); setCCount(cCount + 1);
      setCMsg(`✓ Enqueued ${value} at [${r}]${r === 0 && cCount > 0 ? " — wrapped, slot reused!" : ""}.`);
    }
  };

  const dequeueBoth = () => {
    if (lf === -1) setLMsg("✗ Underflow — linear queue empty.");
    else {
      const next = [...lSlots];
      const rem = next[lf];
      next[lf] = null;
      let f = lf + 1, r = lr;
      if (f > r) { f = -1; r = -1; }
      setLSlots(next); setLf(f); setLr(r);
      setLMsg(`✓ Dequeued ${rem} from [${lf}] — slot now wasted.`);
    }
    if (cCount === 0) setCMsg("✗ Underflow — ring empty.");
    else {
      const next = [...cSlots];
      const rem = next[cf];
      next[cf] = null;
      let f = cf, r = cr;
      if (cf === cr) { f = -1; r = -1; } else f = (cf + 1) % MAX;
      setCSlots(next); setCf(f); setCr(r); setCCount(cCount - 1);
      setCMsg(`✓ Dequeued ${rem} from [${cf}] — slot reusable.`);
    }
  };

  const resetBoth = () => {
    clearInterval(demoTimer.current);
    setDemoRunning(false);
    setLSlots(Array(MAX).fill(null)); setLf(-1); setLr(-1); setLFails(0);
    setLMsg("Waiting for operations…");
    setCSlots(Array(MAX).fill(null)); setCf(-1); setCr(-1); setCCount(0);
    setCMsg("Waiting for operations…");
  };

  const runDemo = () => {
    if (demoRunning) return;
    resetBoth();
    const steps = simulateDemo();
    setDemoRunning(true);
    setLMsg("Demo: 6 enqueues → 3 dequeues → 3 more enqueues…");
    setCMsg("Demo: same script on the ring…");
    let i = 0;
    demoTimer.current = setInterval(() => {
      const st = steps[i];
      setLSlots(st.ls); setLf(st.lf); setLr(st.lr); setLFails(st.lFails); setLMsg(st.lMsg);
      setCSlots(st.cs); setCf(st.cf); setCr(st.cr); setCCount(st.cc); setCMsg(st.cMsg);
      i += 1;
      if (i >= steps.length) {
        clearInterval(demoTimer.current);
        setDemoRunning(false);
      }
    }, 950);
  };

  const lUsed = lf === -1 ? 0 : lr - lf + 1;
  const lWasted = lf > 0 ? lf : 0;
  const lFree = MAX - (lr + 1);

  return (
    <section id="compare" className="relative border-t border-ink bg-white text-ink">
      <div className="mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-32">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-start gap-5 md:gap-8">
              <span className="font-heading text-6xl font-black leading-none text-electric md:text-8xl">VS</span>
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.3em] text-ink">Compare Mode</span>
                <h2 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">Linear vs Circular</h2>
              </div>
            </div>
            <p className="max-w-sm font-sans text-base leading-relaxed text-ink">
              One control panel, two queues, identical operations — watch the linear queue
              choke on wasted slots while the ring reuses every one.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12" delay={0.05}>
          <div className={`flex flex-wrap items-stretch gap-3 ${demoRunning ? "pointer-events-none opacity-50" : ""}`}>
            <input
              type="number"
              min="0"
              max="999"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && enqueueBoth()}
              placeholder="Value (blank = random)"
              data-testid="compare-value-input"
              className="w-44 border-2 border-ink bg-white px-3 py-3 font-mono text-xs font-bold text-ink placeholder:font-normal placeholder:text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
            />
            <button onClick={enqueueBoth} data-testid="compare-enqueue" className="flex items-center gap-2 bg-enqueue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5">
              <Plus size={15} /> Enqueue Both
            </button>
            <button onClick={dequeueBoth} data-testid="compare-dequeue" className="flex items-center gap-2 bg-dequeue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5">
              <Minus size={15} /> Dequeue Both
            </button>
            <button onClick={resetBoth} data-testid="compare-reset" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-white">
              <RotateCcw size={15} /> Reset
            </button>
            <button onClick={runDemo} data-testid="compare-demo" className="flex items-center gap-2 bg-signal px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-transform hover:-translate-y-0.5">
              <Play size={15} /> {demoRunning ? "Demo Running…" : "Run Waste Demo"}
            </button>
          </div>
        </Reveal>

        <div ref={shareRef} className="mt-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Reveal delay={0.1}>
            <div data-testid="compare-linear-panel" className="border border-ink bg-white p-6 text-ink md:p-8">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]">Linear Queue</span>
                <span className="font-mono text-xs text-ink">front={lf} · rear={lr}</span>
              </div>
              <div className="flex items-end gap-2 overflow-x-auto pb-2">
                {lSlots.map((v, i) => {
                  const wasted = lf > 0 && i < lf;
                  return (
                    <div key={i} className="flex shrink-0 flex-col items-center gap-1">
                      <div className="h-4 font-mono text-[9px] font-bold uppercase">{i === lf && <span className="text-enqueue">F</span>}</div>
                      <motion.div
                        animate={{ scale: v !== null ? 1 : 0.96 }}
                        className={`relative grid h-12 w-12 place-items-center border-2 md:h-14 md:w-14 ${wasted ? "border-dequeue/50" : "border-ink"} bg-paper`}
                        style={wasted ? WASTE_STRIPES : undefined}
                      >
                        <span className="font-mono text-sm font-bold">{v !== null ? v : ""}</span>
                        {wasted && (
                          <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 font-mono text-[7px] font-bold uppercase text-dequeue">waste</span>
                        )}
                      </motion.div>
                      <span className="font-mono text-[9px] text-ink">[{i}]</span>
                      <div className="h-3 font-mono text-[9px] font-bold uppercase">{i === lr && <span className="text-dequeue">R</span>}</div>
                    </div>
                  );
                })}
              </div>
              <p data-testid="compare-linear-msg" className={`mt-4 font-mono text-xs leading-relaxed ${lMsg.startsWith("✗") ? "text-dequeue font-bold" : "text-ink"}`}>
                {lMsg}
              </p>
              <div data-testid="compare-linear-stats" className="mt-4 flex gap-4 border-t border-ink/15 pt-3 font-mono text-[11px]">
                <span>used <b>{lUsed}</b></span>
                <span>free <b>{lFree}</b></span>
                <span className={lWasted > 0 ? "text-dequeue font-bold" : ""}>wasted <b>{lWasted}</b></span>
                <span className={lFails > 0 ? "text-dequeue font-bold" : ""}>rejected <b>{lFails}</b></span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div data-testid="compare-circular-panel" className="border border-ink bg-white p-6 text-ink md:p-8">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]">Circular Queue</span>
                <span className="font-mono text-xs text-ink">front={cf} · rear={cr} · size={cCount}</span>
              </div>
              <div className="relative mx-auto h-[210px] w-[210px]">
                <div className="absolute left-1/2 top-1/2 h-[158px] w-[158px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-ink/25" />
                {cSlots.map((v, i) => {
                  const angle = (i / MAX) * 2 * Math.PI - Math.PI / 2;
                  const x = Math.cos(angle) * RADIUS;
                  const y = Math.sin(angle) * RADIUS;
                  const isF = i === cf;
                  const isR = i === cr;
                  return (
                    <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}>
                      <motion.div
                        animate={{
                          borderColor: v !== null ? "#0A0A0A" : "rgba(10,10,10,0.25)",
                          backgroundColor: isF && v !== null ? "#00C853" : isR && v !== null ? "#FF2A00" : "#FFFFFF",
                        }}
                        className="grid h-11 w-11 place-items-center border-2"
                      >
                        <span className={`font-mono text-xs font-bold ${(isF || isR) && v !== null ? "text-white" : "text-ink"}`}>
                          {v !== null ? v : ""}
                        </span>
                      </motion.div>
                      <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 font-mono text-[8px] text-ink">[{i}]</span>
                    </div>
                  );
                })}
              </div>
              <p data-testid="compare-circular-msg" className={`mt-4 font-mono text-xs leading-relaxed ${cMsg.startsWith("✗") ? "text-dequeue font-bold" : "text-ink"}`}>
                {cMsg}
              </p>
              <div data-testid="compare-circular-stats" className="mt-4 flex gap-4 border-t border-ink/15 pt-3 font-mono text-[11px]">
                <span>used <b>{cCount}</b></span>
                <span>free <b>{MAX - cCount}</b></span>
                <span>wasted <b>0</b></span>
                <span>rejected <b>0</b></span>
              </div>
            </div>
          </Reveal>
          </div>

          {lFails > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            data-testid="compare-verdict"
            className="mt-8 border-l-4 border-electric bg-surface-alt px-5 py-4"
          >
            <p className="font-mono text-sm leading-relaxed text-ink">
              <span className="font-bold text-electric">VERDICT:</span> identical operations — the linear queue rejected{" "}
              <b className="text-dequeue">{lFails}</b> enqueue(s) while {lWasted > 0 ? <b>{lWasted}</b> : "its"} freed slot(s) sat
              unused. The circular queue reused every slot with <span className="font-bold text-electric">(rear + 1) % MAX</span> and rejected none.
            </p>
          </motion.div>
        )}
        </div>

        <ShareBar
          param="compare"
          bgColor="#FFFFFF"
          encode={() =>
            `${lSlots.map((v) => (v === null ? "_" : v)).join(",")};${lf};${lr};${lFails}~${cSlots
              .map((v) => (v === null ? "_" : v))
              .join(",")};${cf};${cr}`
          }
          targetRef={shareRef}
        />
      </div>
    </section>
  );
};
