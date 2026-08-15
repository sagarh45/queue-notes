import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, RotateCcw, Eye, List } from "lucide-react";
import { toast } from "sonner";
import { Explainer, ShareBar } from "./StepShare";
import { HistoryLog, SpeedControl } from "./HistoryControls";
import { AlgoView } from "./AlgoView";
import { PRIORITY_ALGOS, PRIORITY_STEPS } from "../lib/content";

const DEFAULT_MAX = 6;
const rand = () => Math.floor(Math.random() * 90 + 10);
const randPriority = () => Math.floor(Math.random() * 5 + 1);

const priorityColor = (p) => {
  if (p <= 1) return "#FF2A00";
  if (p === 2) return "#FF7A00";
  if (p === 3) return "#FFC900";
  if (p === 4) return "#38A3FF";
  return "#8A8A8A";
};

const hydrate = () => {
  try {
    const raw = new URLSearchParams(window.location.search).get("priority");
    if (!raw) return null;
    const items = raw.split(",").map((pair, i) => {
      const [v, p] = pair.split(":");
      return { id: i + 1, value: parseInt(v, 10), priority: parseInt(p, 10) };
    });
    if (items.some((el) => isNaN(el.value) || isNaN(el.priority)) || items.length > 12) return null;
    return items;
  } catch {
    return null;
  }
};
const SHARED = hydrate();
const INIT_MAX = SHARED ? Math.max(SHARED.length, DEFAULT_MAX) : DEFAULT_MAX;

export const PriorityQueueVisualizer = () => {
  const boxRef = useRef(null);
  const [max, setMax] = useState(INIT_MAX);
  const [maxInput, setMaxInput] = useState(String(INIT_MAX));
  const [items, setItems] = useState(SHARED || []);
  const [explanation, setExplanation] = useState(
    SHARED ? "Loaded a shared snapshot — priority queue restored from the link." : ""
  );
  const [algo, setAlgo] = useState(null);
  const [input, setInput] = useState("");
  const [priorityInput, setPriorityInput] = useState("");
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
    setItems([]);
    setHistory([]);
    setAlgo(null);
    setExplanation(`MAX capacity set to ${n} — priority queue reset.`);
  };

  const enqueue = () => {
    setAlgo("enqueue");
    if (items.length === max) {
      toast.error("Priority Queue full", { description: `Max ${max} elements.` });
      setExplanation(`size == MAX (${max}) → Overflow. No room for another element.`);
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
    const priority = priorityInput === "" ? randPriority() : parseInt(priorityInput, 10);
    setInput("");
    setPriorityInput("");
    const el = { id: Date.now() + Math.random(), value, priority };
    const next = [...items, el].sort((a, b) => a.priority - b.priority);
    setItems(next);
    const pos = next.findIndex((x) => x.id === el.id);
    setExplanation(
      `${el.value} (priority ${el.priority}) inserted at position ${pos}` +
        (pos < items.length
          ? `, sliding ahead of ${items.length - pos} lower-priority element(s).`
          : " — nothing to overtake, it joins the back.")
    );
    log("enqueue", `Enqueued ${el.value} (priority ${el.priority})`, { value: el.value, priority: el.priority });
    toast.success(`Inserted ${el.value}`, { description: `Priority ${el.priority} — slotted into order.` });
  };

  const dequeue = () => {
    setAlgo("dequeue");
    if (items.length === 0) {
      toast.error("Priority Queue empty");
      setExplanation("size == 0 → Underflow. Nothing to serve.");
      return;
    }
    const removed = items[0];
    setItems(items.slice(1));
    setExplanation(
      `Dequeued ${removed.value} from the front — its priority ${removed.priority} was the most urgent in the queue.`
    );
    log("dequeue", `Dequeued ${removed.value} (priority ${removed.priority})`);
    toast(`Dequeued ${removed.value}`, { description: `Highest priority (${removed.priority}) served first.` });
  };

  const reset = () => {
    setItems([]);
    setExplanation("");
    setAlgo(null);
    setHistory([]);
  };

  const peek = () => {
    setAlgo("peek");
    if (items.length === 0) {
      toast.error("Priority Queue empty");
      setExplanation("Peek → size == 0 → Underflow. Nothing to peek at.");
      return;
    }
    setHighlight(0);
    setExplanation(`Peek → queue[0] = ${items[0].value} (priority ${items[0].priority}) — the most urgent element, read without removing.`);
    log("peek", `Peeked ${items[0].value} (priority ${items[0].priority})`);
    clearTimeout(hlTimer.current);
    hlTimer.current = setTimeout(() => setHighlight(null), 1600 / speed);
  };

  const checkEmpty = () => {
    setAlgo("isEmpty");
    const empty = items.length === 0;
    setExplanation(empty ? "isEmpty → size == 0 → TRUE. The queue is empty." : `isEmpty → size == ${items.length} → FALSE.`);
    log("check", `isEmpty → ${empty}`);
  };

  const checkFull = () => {
    setAlgo("isFull");
    const full = items.length === max;
    setExplanation(
      full ? `isFull → size == MAX (${max}) → TRUE. No more inserts.` : `isFull → size == ${items.length} < ${max} → FALSE. Space remains.`
    );
    log("check", `isFull → ${full}`);
  };

  const display = () => {
    setAlgo("display");
    if (items.length === 0) {
      toast.error("Priority Queue empty");
      setExplanation("Display → the queue is empty, nothing to traverse.");
      return;
    }
    setTraversing(true);
    const snapshot = [...items];
    let i = 0;
    setHighlight(0);
    setExplanation(`Display → position 0: ${snapshot[0].value} (priority ${snapshot[0].priority})`);
    travTimer.current = setInterval(() => {
      i += 1;
      if (i >= snapshot.length) {
        clearInterval(travTimer.current);
        setHighlight(null);
        setTraversing(false);
        setExplanation(`Display complete → priority order: [ ${snapshot.map((el) => `${el.value}(p${el.priority})`).join(", ")} ]`);
        log("display", `Displayed ${snapshot.length} element(s) in priority order`);
        return;
      }
      setHighlight(i);
      setExplanation(`Display → position ${i}: ${snapshot[i].value} (priority ${snapshot[i].priority})`);
    }, 700 / speed);
  };

  const replay = () => {
    if (replaying || traversing || history.length === 0) return;
    let arr = SHARED ? [...SHARED] : [];
    const steps = [{ items: arr, text: "Replay started — rewound to the initial state." }];
    history.forEach((op, k) => {
      if (op.type === "enqueue") {
        arr = [...arr, { id: `rp${k}`, value: op.value, priority: op.priority }].sort((a, b) => a.priority - b.priority);
        steps.push({ items: arr, text: `Step ${k + 1}: enqueued ${op.value} (priority ${op.priority}) into sorted position.` });
      } else if (op.type === "dequeue") {
        const removed = arr[0];
        arr = arr.slice(1);
        steps.push({ items: arr, text: `Step ${k + 1}: dequeued ${removed.value} (priority ${removed.priority}) from the front.` });
      } else if (op.type === "reset") {
        arr = [];
        steps.push({ items: arr, text: `Step ${k + 1}: queue reset.` });
      } else {
        steps.push({ items: arr, text: `Step ${k + 1}: ${op.text}.` });
      }
    });
    setReplaying(true);
    const apply = (st) => { setItems(st.items); setExplanation(st.text); };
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
    <div ref={boxRef} data-testid="priority-visualizer" className="border border-ink bg-surface p-6 hard-shadow md:p-8">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">MAX</span>
          <input
            type="number"
            min="2"
            max="12"
            value={maxInput}
            onChange={(e) => changeMax(e.target.value)}
            onBlur={() => setMaxInput(String(max))}
            disabled={busy}
            data-testid="priority-max-input"
            className="w-14 border-2 border-ink bg-paper px-2 py-1 font-mono text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-ink/30 disabled:opacity-50"
          />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">· lower # = higher priority</span>
        </div>
        <span className="font-mono text-xs text-ink">size={items.length}</span>
      </div>

      <div className="flex min-h-[112px] items-stretch gap-3 overflow-x-auto rounded-none border border-dashed border-ink/25 p-4">
        <AnimatePresence mode="popLayout">
          {items.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid w-full place-items-center font-mono text-xs uppercase tracking-[0.2em] text-ink"
            >
              Empty — enqueue to see auto-sorting
            </motion.div>
          )}
          {items.map((el, i) => (
            <motion.div
              key={el.id}
              layout
              initial={{ opacity: 0, scale: 0.6, y: -24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: 24 }}
              transition={{ type: "spring", stiffness: 300 * speed, damping: 30 }}
              className={`relative flex w-20 shrink-0 flex-col items-center justify-center border-2 border-ink p-3 transition-colors ${
                highlight === i ? "bg-signal/40" : "bg-paper"
              }`}
            >
              {i === 0 && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-enqueue px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                  front
                </span>
              )}
              <span className="font-mono text-xl font-bold">{el.value}</span>
              <span
                className="mt-2 grid h-6 w-6 place-items-center rounded-full font-mono text-[11px] font-bold text-white"
                style={{ backgroundColor: priorityColor(el.priority) }}
              >
                {el.priority}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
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
          data-testid="priority-value-input"
          className="w-44 border-2 border-ink bg-paper px-3 py-3 font-mono text-xs font-bold text-ink placeholder:font-normal placeholder:text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
        />
        <select
          value={priorityInput}
          onChange={(e) => setPriorityInput(e.target.value)}
          data-testid="priority-priority-select"
          className="border-2 border-ink bg-paper px-3 py-3 font-mono text-xs font-bold uppercase text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
        >
          <option value="">Priority: random</option>
          {[1, 2, 3, 4, 5].map((p) => (
            <option key={p} value={p}>Priority {p}</option>
          ))}
        </select>
        <button onClick={enqueue} data-testid="priority-enqueue" className="flex items-center gap-2 bg-enqueue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5">
          <Plus size={15} /> Enqueue
        </button>
        <button onClick={dequeue} data-testid="priority-dequeue" className="flex items-center gap-2 bg-dequeue px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5">
          <Minus size={15} /> Dequeue
        </button>
        <button onClick={peek} data-testid="priority-peek" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <Eye size={15} /> Peek
        </button>
        <button onClick={display} data-testid="priority-display" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <List size={15} /> Display
        </button>
        <button onClick={checkEmpty} data-testid="priority-isempty" className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          isEmpty?
        </button>
        <button onClick={checkFull} data-testid="priority-isfull" className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          isFull?
        </button>
        <button onClick={reset} data-testid="priority-reset" className="flex items-center gap-2 border border-ink px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <RotateCcw size={15} /> Reset
        </button>
        <SpeedControl speed={speed} setSpeed={setSpeed} prefix="priority" />
      </div>
      <Explainer text={explanation} testId="priority-explainer" />
      <HistoryLog entries={history} onReplay={replay} replaying={replaying} prefix="priority" />
      <ShareBar
        param="priority"
        encode={() => items.map((el) => `${el.value}:${el.priority}`).join(",")}
        targetRef={boxRef}
      />
      <p className="mt-5 font-sans text-sm leading-relaxed text-ink">
        Each element carries a <b>priority</b>. On insert it slides into sorted position;
        dequeue always removes the highest-priority element at the <b>front</b>.
      </p>
        </div>
        <div className="min-w-0">
          <AlgoView algoKey={algo} algos={PRIORITY_ALGOS} steps={PRIORITY_STEPS} testId="priority-algo" />
        </div>
      </div>
    </div>
  );
};
