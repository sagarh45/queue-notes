import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Minus, RotateCcw, Eye, List } from "lucide-react";
import { toast } from "sonner";
import { Explainer, ShareBar } from "./StepShare";
import { HistoryLog, SpeedControl } from "./HistoryControls";
import { AlgoView } from "./AlgoView";
import { CIRCULAR_ALGOS, CIRCULAR_STEPS } from "../lib/content";

const DEFAULT_MAX = 8;
const rand = () => Math.floor(Math.random() * 90 + 10);
const RADIUS = 120;

const hydrate = () => {
  try {
    const raw = new URLSearchParams(window.location.search).get("circular");
    if (!raw) return null;
    const [cells, f, r] = raw.split(";");
    const arr = cells.split(",");
    if (arr.length < 2 || arr.length > 12) return null;
    const slots = arr.map((c, i) => (c === "_" ? null : { value: parseInt(c, 10), id: i + 1 }));
    return { slots, front: parseInt(f, 10), rear: parseInt(r, 10), count: slots.filter(Boolean).length };
  } catch {
    return null;
  }
};
const SHARED = hydrate();
const INIT_MAX = SHARED ? SHARED.slots.length : DEFAULT_MAX;

export const CircularQueueVisualizer = () => {
  const boxRef = useRef(null);
  const [max, setMax] = useState(INIT_MAX);
  const [maxInput, setMaxInput] = useState(String(INIT_MAX));
  const [slots, setSlots] = useState(SHARED ? SHARED.slots : Array(INIT_MAX).fill(null));
  const [front, setFront] = useState(SHARED ? SHARED.front : -1);
  const [rear, setRear] = useState(SHARED ? SHARED.rear : -1);
  const [count, setCount] = useState(SHARED ? SHARED.count : 0);
  const [explanation, setExplanation] = useState(
    SHARED ? "Loaded a shared snapshot — ring state restored from the link." : ""
  );
  const [algo, setAlgo] = useState(null);
  const [input, setInput] = useState("");
  const [speed, setSpeed] = useState(1);
  const [history, setHistory] = useState([]);
  const [replaying, setReplaying] = useState(false);
  const replayTimer = useRef(null);
  const travTimer = useRef(null);
  const hlTimer = useRef(null);
  const [highlight, setHighlight] = useState(null);
  const [traversing, setTraversing] = useState(false);
  useEffect(
    () => () => {
      clearInterval(replayTimer.current);
      clearInterval(travTimer.current);
      clearTimeout(hlTimer.current);
    },
    []
  );
  const log = (type, text, extra = {}) =>
    setHistory((h) => [...h, { id: Date.now() + Math.random(), type, text, ...extra }]);

  const changeMax = (raw) => {
    setMaxInput(raw);
    if (raw === "") return;
    const n = parseInt(raw, 10);
    if (isNaN(n) || n < 2 || n > 12) return;
    setMax(n);
    setSlots(Array(n).fill(null));
    setFront(-1);
    setRear(-1);
    setCount(0);
    setHistory([]);
    setAlgo(null);
    setExplanation(`MAX capacity set to ${n} — ring reset. front = rear = -1.`);
  };

  const enqueue = () => {
    setAlgo("enqueue");
    if (count === max) {
      toast.error("Queue Overflow", { description: "The circular queue is full." });
      setExplanation(`size == MAX (${max}) → Overflow. Every ring slot is occupied — no modulo trick helps a full ring.`);
      return;
    }
    let value;
    if (input.trim() !== "") {
      const parsed = parseInt(input, 10);
      if (isNaN(parsed) || parsed < 0 || parsed > 999) {
        toast.error("Invalid value", { description: "Enter a number between 0 and 999." });
        return;
      }
      value = parsed;
    } else {
      value = rand();
    }
    setInput("");
    const r = rear === -1 ? 0 : (rear + 1) % max;
    const next = [...slots];
    next[r] = { value, id: Date.now() + Math.random() };
    setSlots(next);
    setRear(r);
    if (front === -1) setFront(0);
    setCount(count + 1);
    setExplanation(
      rear === -1
        ? `Queue was empty → front = 0, rear = 0. Stored ${value} at queue[0].`
        : `rear = (${rear} + 1) % ${max} = ${r}. Stored ${value} at queue[${r}].` +
            (r === 0 ? " The rear pointer wrapped around the ring!" : "")
    );
    log("enqueue", `Enqueued ${value} at queue[${r}]`, { value });
  };

  const dequeue = () => {
    setAlgo("dequeue");
    if (count === 0) {
      toast.error("Queue Underflow", { description: "The circular queue is empty." });
      setExplanation("size == 0 → Underflow. The ring is empty, nothing to read.");
      return;
    }
    const removed = slots[front].value;
    const next = [...slots];
    next[front] = null;
    let f = front;
    let r = rear;
    if (front === rear) { f = -1; r = -1; }
    else f = (front + 1) % max;
    setSlots(next);
    setFront(f);
    setRear(r);
    setCount(count - 1);
    setExplanation(
      f === -1
        ? `Read ${removed} from queue[${front}]. front == rear → queue empty, both pointers reset to -1.`
        : `Read ${removed} from queue[${front}]. front = (${front} + 1) % ${max} = ${f}.` +
            (f === 0 ? " The front pointer wrapped back to slot 0!" : "")
    );
    log("dequeue", `Dequeued ${removed} from queue[${front}]`);
    toast(`Dequeued ${removed}`, { description: "Front pointer wraps with modulo." });
  };

  const reset = () => {
    setSlots(Array(max).fill(null));
    setFront(-1);
    setRear(-1);
    setCount(0);
    setExplanation("");
    setAlgo(null);
    setHistory([]);
  };

  const peek = () => {
    setAlgo("peek");
    if (count === 0) {
      toast.error("Queue Underflow", { description: "Nothing to peek at." });
      setExplanation("Peek → size == 0 → Underflow. The ring is empty.");
      return;
    }
    setHighlight(front);
    setExplanation(`Peek → queue[front] = queue[${front}] = ${slots[front].value}. Read without removing — the ring is unchanged.`);
    log("peek", `Peeked ${slots[front].value} at queue[${front}]`);
    clearTimeout(hlTimer.current);
    hlTimer.current = setTimeout(() => setHighlight(null), 1600 / speed);
  };

  const checkEmpty = () => {
    setAlgo("isEmpty");
    const empty = count === 0;
    setExplanation(
      empty
        ? "isEmpty → front == -1 → TRUE. The ring is empty."
        : `isEmpty → front == ${front} ≠ -1 → FALSE. The ring holds ${count} element(s).`
    );
    log("check", `isEmpty → ${empty}`);
  };

  const checkFull = () => {
    setAlgo("isFull");
    const full = count === max;
    setExplanation(
      full
        ? `isFull → size == MAX (${max}) → TRUE. Every ring slot is occupied.`
        : `isFull → size == ${count} < ${max} → FALSE. Space remains on the ring.`
    );
    log("check", `isFull → ${full}`);
  };

  const display = () => {
    setAlgo("display");
    if (count === 0) {
      toast.error("Queue Underflow", { description: "Nothing to display." });
      setExplanation("Display → the ring is empty, nothing to traverse.");
      return;
    }
    setTraversing(true);
    const values = [slots[front].value];
    let step = 0;
    setHighlight(front);
    setExplanation(`Display → visiting queue[${front}] = ${slots[front].value}`);
    travTimer.current = setInterval(() => {
      step += 1;
      if (step >= count) {
        clearInterval(travTimer.current);
        setHighlight(null);
        setTraversing(false);
        setExplanation(`Display complete → front to rear (wrapping with % ${max}): [ ${values.join(", ")} ]`);
        log("display", `Displayed ${values.length} element(s): ${values.join(", ")}`);
        return;
      }
      const idx = (front + step) % max;
      values.push(slots[idx].value);
      setHighlight(idx);
      setExplanation(`Display → visiting queue[${idx}] = ${slots[idx].value}${idx === 0 && front !== 0 ? " (wrapped around the ring!)" : ""}`);
    }, 700 / speed);
  };

  const replay = () => {
    if (replaying || traversing || history.length === 0) return;
    const base = SHARED
      ? { slots: [...SHARED.slots], front: SHARED.front, rear: SHARED.rear, count: SHARED.count }
      : { slots: Array(max).fill(null), front: -1, rear: -1, count: 0 };
    let { slots: s, front: f, rear: r, count: c } = base;
    const steps = [{ slots: s, front: f, rear: r, count: c, text: "Replay started — rewound to the initial state." }];
    history.forEach((op, k) => {
      s = [...s];
      if (op.type === "enqueue") {
        r = r === -1 ? 0 : (r + 1) % max;
        s[r] = { value: op.value, id: `rp${k}` };
        if (f === -1) f = 0;
        c += 1;
        steps.push({ slots: s, front: f, rear: r, count: c, text: `Step ${k + 1}: enqueued ${op.value} at queue[${r}].` });
      } else if (op.type === "dequeue") {
        const removed = s[f].value;
        s[f] = null;
        const old = f;
        if (f === r) { f = -1; r = -1; }
        else f = (f + 1) % max;
        c -= 1;
        steps.push({ slots: s, front: f, rear: r, count: c, text: `Step ${k + 1}: dequeued ${removed} from queue[${old}].` });
      } else if (op.type === "reset") {
        s = Array(max).fill(null); f = -1; r = -1; c = 0;
        steps.push({ slots: s, front: f, rear: r, count: c, text: `Step ${k + 1}: ring reset.` });
      } else {
        steps.push({ slots: s, front: f, rear: r, count: c, text: `Step ${k + 1}: ${op.text}.` });
      }
    });
    setReplaying(true);
    const apply = (st) => { setSlots(st.slots); setFront(st.front); setRear(st.rear); setCount(st.count); setExplanation(st.text); };
    apply(steps[0]);
    let i = 0;
    replayTimer.current = setInterval(() => {
      i += 1;
      if (i >= steps.length) {
        clearInterval(replayTimer.current);
        setReplaying(false);
        return;
      }
      apply(steps[i]);
    }, 1100 / speed);
  };

  const busy = replaying || traversing;

  return (
    <div ref={boxRef} data-testid="circular-visualizer" className="border border-ink bg-surface p-6 hard-shadow md:p-8">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">Ring · MAX</span>
          <input
            type="number"
            min="2"
            max="12"
            value={maxInput}
            onChange={(e) => changeMax(e.target.value)}
            onBlur={() => setMaxInput(String(max))}
            disabled={busy}
            data-testid="circular-max-input"
            className="w-14 border-2 border-ink bg-paper px-2 py-1 font-mono text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-ink/30 disabled:opacity-50"
          />
        </div>
        <span className="font-mono text-xs text-ink">front={front} · rear={rear} · size={count}</span>
      </div>

      <div className="relative mx-auto h-[320px] w-[320px]">
        <div className="absolute left-1/2 top-1/2 h-[248px] w-[248px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-ink/25" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="font-heading text-3xl font-black text-ink">{count}</div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink">elements</div>
        </div>

        {slots.map((slot, i) => {
          const angle = (i / max) * 2 * Math.PI - Math.PI / 2;
          const x = Math.cos(angle) * RADIUS;
          const y = Math.sin(angle) * RADIUS;
          const isFront = i === front;
          const isRear = i === rear;
          return (
            <div
              key={i}
              className="absolute left-1/2 top-1/2"
              style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))` }}
            >
              <motion.div
                animate={{
                  borderColor: slot ? "#0A0A0A" : "rgba(10,10,10,0.25)",
                  backgroundColor:
                    highlight === i && slot
                      ? "#FFC900"
                      : isFront && slot
                      ? "#00C853"
                      : isRear && slot
                      ? "#FF2A00"
                      : "#F9F9F6",
                }}
                transition={{ duration: 0.4 / speed }}
                className="grid h-12 w-12 place-items-center border-2"
              >
                <span
                  className={`font-mono text-sm font-bold ${
                    (isFront || isRear) && slot && highlight !== i ? "text-white" : "text-ink"
                  }`}
                >
                  {slot ? slot.value : ""}
                </span>
              </motion.div>
              <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 font-mono text-[9px] text-ink">
                [{i}]
              </span>
              {isFront && slot && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono text-[9px] font-bold text-enqueue">F</span>
              )}
              {isRear && slot && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono text-[9px] font-bold text-dequeue" style={{ top: isFront ? "-1.6rem" : "-1rem" }}>R</span>
              )}
            </div>
          );
        })}
      </div>

      <div className={`mt-6 flex flex-wrap items-stretch gap-3 ${busy ? "pointer-events-none opacity-50" : ""}`}>
        <input
          type="number"
          min="0"
          max="999"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && enqueue()}
          placeholder="Value (blank = random)"
          data-testid="circular-value-input"
          className="w-44 border-2 border-ink bg-paper px-3 py-3 font-mono text-xs font-bold text-ink placeholder:font-normal placeholder:text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
        />
        <button onClick={enqueue} data-testid="circular-enqueue" className="flex items-center gap-2 bg-enqueue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5">
          <Plus size={15} /> Enqueue
        </button>
        <button onClick={dequeue} data-testid="circular-dequeue" className="flex items-center gap-2 bg-dequeue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5">
          <Minus size={15} /> Dequeue
        </button>
        <button onClick={peek} data-testid="circular-peek" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <Eye size={15} /> Peek
        </button>
        <button onClick={display} data-testid="circular-display" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <List size={15} /> Display
        </button>
        <button onClick={checkEmpty} data-testid="circular-isempty" className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          isEmpty?
        </button>
        <button onClick={checkFull} data-testid="circular-isfull" className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          isFull?
        </button>
        <button onClick={reset} data-testid="circular-reset" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <RotateCcw size={15} /> Reset
        </button>
        <SpeedControl speed={speed} setSpeed={setSpeed} prefix="circular" />
      </div>
      <Explainer text={explanation} testId="circular-explainer" />
      <HistoryLog entries={history} onReplay={replay} replaying={replaying} prefix="circular" />
      <ShareBar
        param="circular"
        encode={() => slots.map((s) => (s ? s.value : "_")).join(",") + ";" + front + ";" + rear}
        targetRef={boxRef}
      />
      <p className="mt-5 font-sans text-sm leading-relaxed text-ink">
        The <b>rear</b> pointer wraps back to index <b>0</b> using <code className="font-mono text-electric">(rear + 1) % MAX</code>,
        so freed slots are reused — no wasted space.
      </p>
        </div>
        <div className="min-w-0">
          <AlgoView algoKey={algo} algos={CIRCULAR_ALGOS} steps={CIRCULAR_STEPS} testId="circular-algo" />
        </div>
      </div>
    </div>
  );
};
