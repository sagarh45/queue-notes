import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, RotateCcw, Eye, List } from "lucide-react";
import { toast } from "sonner";
import { Explainer, ShareBar } from "./StepShare";
import { HistoryLog, SpeedControl } from "./HistoryControls";
import { AlgoView } from "./AlgoView";
import { LINEAR_ALGOS, LINEAR_STEPS } from "../lib/content";

const DEFAULT_MAX = 6;
const rand = () => Math.floor(Math.random() * 90 + 10);

const hydrate = () => {
  try {
    const raw = new URLSearchParams(window.location.search).get("linear");
    if (!raw) return null;
    const [cells, f, r] = raw.split(";");
    const arr = cells.split(",");
    if (arr.length < 2 || arr.length > 12) return null;
    return {
      slots: arr.map((c, i) => (c === "_" ? null : { value: parseInt(c, 10), id: i + 1 })),
      front: parseInt(f, 10),
      rear: parseInt(r, 10),
    };
  } catch {
    return null;
  }
};
const SHARED = hydrate();
const INIT_MAX = SHARED ? SHARED.slots.length : DEFAULT_MAX;

export const LinearQueueVisualizer = () => {
  const boxRef = useRef(null);
  const [max, setMax] = useState(INIT_MAX);
  const [maxInput, setMaxInput] = useState(String(INIT_MAX));
  const [slots, setSlots] = useState(SHARED ? SHARED.slots : Array(INIT_MAX).fill(null));
  const [front, setFront] = useState(SHARED ? SHARED.front : -1);
  const [rear, setRear] = useState(SHARED ? SHARED.rear : -1);
  const [explanation, setExplanation] = useState(
    SHARED ? "Loaded a shared snapshot — queue state restored from the link." : ""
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
    setHistory([]);
    setAlgo(null);
    setExplanation(`MAX capacity set to ${n} — queue reset. front = rear = -1.`);
  };

  const enqueue = () => {
    setAlgo("enqueue");
    if (rear === max - 1) {
      toast.error("Queue Overflow", { description: "Rear reached the end of the array." });
      setExplanation(
        front > 0
          ? `rear == MAX-1 (${max - 1}) → Overflow. Rejected even though ${front} freed slot(s) sit unused at the start — a linear queue can't reuse them.`
          : `rear == MAX-1 (${max - 1}) → Overflow. Every slot is occupied.`
      );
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
    const next = [...slots];
    const r = rear + 1;
    next[r] = { value, id: Date.now() + Math.random() };
    setSlots(next);
    setRear(r);
    if (front === -1) setFront(0);
    setExplanation(
      front === -1
        ? `Queue was empty → front set to 0, rear set to 0. Stored ${value} at queue[0].`
        : `rear moved ${rear} → ${r}. Stored ${value} at queue[${r}]. front stays at ${front}.`
    );
    log("enqueue", `Enqueued ${value} at queue[${r}]`, { value });
  };

  const dequeue = () => {
    setAlgo("dequeue");
    if (front === -1 || front > rear) {
      toast.error("Queue Underflow", { description: "The queue is empty." });
      setExplanation("dequeue → front == -1 → Underflow. The queue is empty.");
      return;
    }
    const removed = slots[front].value;
    const next = [...slots];
    next[front] = null;
    let f = front + 1;
    let r = rear;
    if (f > r) { f = -1; r = -1; }
    setSlots(next);
    setFront(f);
    setRear(r);
    setExplanation(
      f === -1
        ? `Read ${removed} from queue[${front}]. Queue is now empty → front and rear both reset to -1.`
        : `Read ${removed} from queue[${front}]. front moved ${front} → ${f}. Slot [${front}] is now wasted space.`
    );
    log("dequeue", `Dequeued ${removed} from queue[${front}]`);
    toast(`Dequeued ${removed}`, { description: "Removed from the FRONT." });
  };

  const reset = () => {
    setSlots(Array(max).fill(null));
    setFront(-1);
    setRear(-1);
    setExplanation("");
    setAlgo(null);
    setHistory([]);
  };

  const peek = () => {
    setAlgo("peek");
    if (front === -1 || front > rear) {
      toast.error("Queue Underflow", { description: "Nothing to peek at." });
      setExplanation("Peek → front == -1 → Underflow. The queue is empty.");
      return;
    }
    setHighlight(front);
    setExplanation(`Peek → queue[front] = queue[${front}] = ${slots[front].value}. Read without removing — the queue is unchanged.`);
    log("peek", `Peeked ${slots[front].value} at queue[${front}]`);
    clearTimeout(hlTimer.current);
    hlTimer.current = setTimeout(() => setHighlight(null), 1600 / speed);
  };

  const checkEmpty = () => {
    setAlgo("isEmpty");
    const empty = front === -1;
    setExplanation(
      empty
        ? "isEmpty → front == -1 → TRUE. The queue is empty."
        : `isEmpty → front == ${front} ≠ -1 → FALSE. The queue holds ${rear - front + 1} element(s).`
    );
    log("check", `isEmpty → ${empty}`);
  };

  const checkFull = () => {
    setAlgo("isFull");
    const full = rear === max - 1;
    setExplanation(
      full
        ? `isFull → rear == MAX-1 (${max - 1}) → TRUE. No more enqueues possible.`
        : `isFull → rear == ${rear} ≠ ${max - 1} → FALSE. Space remains.`
    );
    log("check", `isFull → ${full}`);
  };

  const display = () => {
    setAlgo("display");
    if (front === -1) {
      toast.error("Queue Underflow", { description: "Nothing to display." });
      setExplanation("Display → the queue is empty, nothing to traverse.");
      return;
    }
    setTraversing(true);
    const values = [slots[front].value];
    let i = front;
    setHighlight(i);
    setExplanation(`Display → visiting queue[${i}] = ${slots[i].value}`);
    travTimer.current = setInterval(() => {
      i += 1;
      if (i > rear) {
        clearInterval(travTimer.current);
        setHighlight(null);
        setTraversing(false);
        setExplanation(`Display complete → front to rear: [ ${values.join(", ")} ]`);
        log("display", `Displayed ${values.length} element(s): ${values.join(", ")}`);
        return;
      }
      values.push(slots[i].value);
      setHighlight(i);
      setExplanation(`Display → visiting queue[${i}] = ${slots[i].value}`);
    }, 700 / speed);
  };

  const replay = () => {
    if (replaying || traversing || history.length === 0) return;
    const base = SHARED
      ? { slots: [...SHARED.slots], front: SHARED.front, rear: SHARED.rear }
      : { slots: Array(max).fill(null), front: -1, rear: -1 };
    let { slots: s, front: f, rear: r } = base;
    const steps = [{ slots: s, front: f, rear: r, text: "Replay started — rewound to the initial state." }];
    history.forEach((op, k) => {
      s = [...s];
      if (op.type === "enqueue") {
        r += 1;
        s[r] = { value: op.value, id: `rp${k}` };
        if (f === -1) f = 0;
        steps.push({ slots: s, front: f, rear: r, text: `Step ${k + 1}: enqueued ${op.value} at queue[${r}].` });
      } else if (op.type === "dequeue") {
        const removed = s[f].value;
        s[f] = null;
        const old = f;
        f += 1;
        if (f > r) { f = -1; r = -1; }
        steps.push({ slots: s, front: f, rear: r, text: `Step ${k + 1}: dequeued ${removed} from queue[${old}].` });
      } else if (op.type === "reset") {
        s = Array(max).fill(null); f = -1; r = -1;
        steps.push({ slots: s, front: f, rear: r, text: `Step ${k + 1}: queue reset.` });
      } else {
        steps.push({ slots: s, front: f, rear: r, text: `Step ${k + 1}: ${op.text}.` });
      }
    });
    setReplaying(true);
    const apply = (st) => { setSlots(st.slots); setFront(st.front); setRear(st.rear); setExplanation(st.text); };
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
    <div ref={boxRef} data-testid="linear-visualizer" className="border border-ink bg-surface p-6 hard-shadow md:p-8">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">Array · MAX</span>
          <input
            type="number"
            min="2"
            max="12"
            value={maxInput}
            onChange={(e) => changeMax(e.target.value)}
            onBlur={() => setMaxInput(String(max))}
            disabled={busy}
            data-testid="linear-max-input"
            className="w-14 border-2 border-ink bg-paper px-2 py-1 font-mono text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-ink/30 disabled:opacity-50"
          />
        </div>
        <span className="font-mono text-xs text-ink">front={front} · rear={rear}</span>
      </div>

      <div className="flex items-end gap-2 overflow-x-auto pb-2 md:gap-3">
        {slots.map((slot, i) => (
          <div key={i} className="flex shrink-0 flex-col items-center gap-2">
            <div className="h-4 font-mono text-[10px] font-bold uppercase tracking-wider">
              {i === front && <span className="text-enqueue">front</span>}
            </div>
            <div className={`relative grid h-16 w-16 place-items-center border-2 transition-colors md:h-20 md:w-20 ${highlight === i ? "border-ink bg-signal/40" : "border-ink bg-paper"}`}>
              <AnimatePresence mode="popLayout">
                {slot && (
                  <motion.span
                    key={slot.id}
                    layout
                    initial={{ scale: 0, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0, opacity: 0, y: 20 }}
                    transition={{ type: "spring", stiffness: 320 * speed, damping: 26 }}
                    className="font-mono text-lg font-bold text-ink md:text-xl"
                  >
                    {slot.value}
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="absolute -bottom-5 font-mono text-[10px] text-ink">[{i}]</span>
            </div>
            <div className="mt-4 h-4 font-mono text-[10px] font-bold uppercase tracking-wider">
              {i === rear && <span className="text-dequeue">rear</span>}
            </div>
          </div>
        ))}
      </div>

      <div className={`mt-8 flex flex-wrap items-stretch gap-3 ${busy ? "pointer-events-none opacity-50" : ""}`}>
        <input
          type="number"
          min="0"
          max="999"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && enqueue()}
          placeholder="Value (blank = random)"
          data-testid="linear-value-input"
          className="w-44 border-2 border-ink bg-paper px-3 py-3 font-mono text-xs font-bold text-ink placeholder:font-normal placeholder:text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
        />
        <button
          onClick={enqueue}
          data-testid="linear-enqueue"
          className="flex items-center gap-2 bg-enqueue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5"
        >
          <Plus size={15} /> Enqueue
        </button>
        <button
          onClick={dequeue}
          data-testid="linear-dequeue"
          className="flex items-center gap-2 bg-dequeue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5"
        >
          <Minus size={15} /> Dequeue
        </button>
        <button
          onClick={peek}
          data-testid="linear-peek"
          className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          <Eye size={15} /> Peek
        </button>
        <button
          onClick={display}
          data-testid="linear-display"
          className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          <List size={15} /> Display
        </button>
        <button
          onClick={checkEmpty}
          data-testid="linear-isempty"
          className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          isEmpty?
        </button>
        <button
          onClick={checkFull}
          data-testid="linear-isfull"
          className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          isFull?
        </button>
        <button
          onClick={reset}
          data-testid="linear-reset"
          className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          <RotateCcw size={15} /> Reset
        </button>
        <SpeedControl speed={speed} setSpeed={setSpeed} prefix="linear" />
      </div>
      <Explainer text={explanation} testId="linear-explainer" />
      <HistoryLog entries={history} onReplay={replay} replaying={replaying} prefix="linear" />
      <ShareBar
        param="linear"
        encode={() => slots.map((s) => (s ? s.value : "_")).join(",") + ";" + front + ";" + rear}
        targetRef={boxRef}
      />
      <p className="mt-5 font-sans text-sm leading-relaxed text-ink">
        Notice the limitation: once <b>rear</b> hits the last slot, enqueue fails with
        overflow — <b>even if earlier slots are free</b>. Circular queues fix exactly this.
      </p>
        </div>
        <div className="min-w-0">
          <AlgoView algoKey={algo} algos={LINEAR_ALGOS} steps={LINEAR_STEPS} testId="linear-algo" />
        </div>
      </div>
    </div>
  );
};
