import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeftToLine, ArrowRightToLine, RotateCcw, Eye, List } from "lucide-react";
import { toast } from "sonner";
import { Explainer, ShareBar } from "./StepShare";
import { HistoryLog, SpeedControl } from "./HistoryControls";
import { AlgoView } from "./AlgoView";
import { DEQUE_ALGOS, DEQUE_STEPS } from "../lib/content";

const DEFAULT_MAX = 6;
const rand = () => Math.floor(Math.random() * 90 + 10);

const hydrate = () => {
  try {
    const raw = new URLSearchParams(window.location.search).get("deque");
    if (!raw) return null;
    const items = raw.split(",").map((v, i) => ({ id: i + 1, value: parseInt(v, 10) }));
    if (items.some((el) => isNaN(el.value)) || items.length < 1 || items.length > 12) return null;
    return items;
  } catch {
    return null;
  }
};
const SHARED = hydrate();
const INIT_MAX = SHARED ? Math.max(SHARED.length, DEFAULT_MAX) : DEFAULT_MAX;

export const DequeVisualizer = () => {
  const boxRef = useRef(null);
  const [max, setMax] = useState(INIT_MAX);
  const [maxInput, setMaxInput] = useState(String(INIT_MAX));
  const [items, setItems] = useState(SHARED || []);
  const [explanation, setExplanation] = useState(
    SHARED ? "Loaded a shared snapshot — deque restored from the link." : ""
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
    setItems([]);
    setHistory([]);
    setAlgo(null);
    setExplanation(`MAX capacity set to ${n} — deque reset.`);
  };

  const readValue = () => {
    if (input.trim() !== "") {
      const parsed = parseInt(input, 10);
      if (isNaN(parsed) || parsed < 0 || parsed > 999) {
        toast.error("Invalid value", { description: "Enter a number between 0 and 999." });
        return null;
      }
      return parsed;
    }
    return rand();
  };

  const insertFront = () => {
    setAlgo("insertFront");
    if (items.length === max) {
      toast.error("Deque Overflow", { description: "The deque is full." });
      setExplanation(`isFull() → size == MAX (${max}) → Overflow. No room at either end.`);
      return;
    }
    const value = readValue();
    if (value === null) return;
    setInput("");
    setItems([{ id: Date.now() + Math.random(), value }, ...items]);
    setExplanation(`insertFront(${value}) → the front pointer steps back and ${value} becomes the new FRONT element.`);
    log("enqueue", `insertFront ${value}`, { value, end: "front" });
    toast.success(`Inserted ${value} at front`);
  };

  const insertRear = () => {
    setAlgo("insertRear");
    if (items.length === max) {
      toast.error("Deque Overflow", { description: "The deque is full." });
      setExplanation(`isFull() → size == MAX (${max}) → Overflow. No room at either end.`);
      return;
    }
    const value = readValue();
    if (value === null) return;
    setInput("");
    setItems([...items, { id: Date.now() + Math.random(), value }]);
    setExplanation(`insertRear(${value}) → the rear pointer steps forward and ${value} becomes the new REAR element.`);
    log("enqueue", `insertRear ${value}`, { value, end: "rear" });
    toast.success(`Inserted ${value} at rear`);
  };

  const deleteFront = () => {
    setAlgo("deleteFront");
    if (items.length === 0) {
      toast.error("Deque Underflow", { description: "The deque is empty." });
      setExplanation("isEmpty() → front == -1 → Underflow. Nothing to delete.");
      return;
    }
    const removed = items[0].value;
    setItems(items.slice(1));
    setExplanation(`deleteFront() → removed ${removed} from the FRONT. The next element becomes the new front.`);
    log("dequeue", `deleteFront ${removed}`, { end: "front" });
    toast(`Deleted ${removed} from front`);
  };

  const deleteRear = () => {
    setAlgo("deleteRear");
    if (items.length === 0) {
      toast.error("Deque Underflow", { description: "The deque is empty." });
      setExplanation("isEmpty() → front == -1 → Underflow. Nothing to delete.");
      return;
    }
    const removed = items[items.length - 1].value;
    setItems(items.slice(0, -1));
    setExplanation(`deleteRear() → removed ${removed} from the REAR. The previous element becomes the new rear.`);
    log("dequeue", `deleteRear ${removed}`, { end: "rear" });
    toast(`Deleted ${removed} from rear`);
  };

  const reset = () => {
    setItems([]);
    setExplanation("");
    setAlgo(null);
    setHistory([]);
  };

  const peekFront = () => {
    setAlgo("peekFront");
    if (items.length === 0) {
      toast.error("Deque Underflow", { description: "Nothing to peek at." });
      setExplanation("peekFront() → isEmpty() → Underflow. The deque is empty.");
      return;
    }
    setHighlight(0);
    setExplanation(`peekFront() → the FRONT element is ${items[0].value}, read without removing it.`);
    log("peek", `peekFront ${items[0].value}`);
    clearTimeout(hlTimer.current);
    hlTimer.current = setTimeout(() => setHighlight(null), 1600 / speed);
  };

  const peekRear = () => {
    setAlgo("peekRear");
    if (items.length === 0) {
      toast.error("Deque Underflow", { description: "Nothing to peek at." });
      setExplanation("peekRear() → isEmpty() → Underflow. The deque is empty.");
      return;
    }
    const idx = items.length - 1;
    setHighlight(idx);
    setExplanation(`peekRear() → the REAR element is ${items[idx].value}, read without removing it.`);
    log("peek", `peekRear ${items[idx].value}`);
    clearTimeout(hlTimer.current);
    hlTimer.current = setTimeout(() => setHighlight(null), 1600 / speed);
  };

  const checkEmpty = () => {
    setAlgo("isEmpty");
    const empty = items.length === 0;
    setExplanation(empty ? "isEmpty() → front == -1 → TRUE. The deque is empty." : `isEmpty() → FALSE. The deque holds ${items.length} element(s).`);
    log("check", `isEmpty → ${empty}`);
  };

  const checkFull = () => {
    setAlgo("isFull");
    const full = items.length === max;
    setExplanation(
      full ? `isFull() → size == MAX (${max}) → TRUE. Both ends are blocked.` : `isFull() → size == ${items.length} < ${max} → FALSE. Space remains.`
    );
    log("check", `isFull → ${full}`);
  };

  const display = () => {
    setAlgo("display");
    if (items.length === 0) {
      toast.error("Deque Underflow", { description: "Nothing to display." });
      setExplanation("display() → the deque is empty, nothing to traverse.");
      return;
    }
    setTraversing(true);
    const snapshot = [...items];
    let i = 0;
    setHighlight(0);
    setExplanation(`display() → front to rear, visiting ${snapshot[0].value}`);
    travTimer.current = setInterval(() => {
      i += 1;
      if (i >= snapshot.length) {
        clearInterval(travTimer.current);
        setHighlight(null);
        setTraversing(false);
        setExplanation(`display() complete → front to rear: [ ${snapshot.map((el) => el.value).join(", ")} ]`);
        log("display", `Displayed ${snapshot.length} element(s): ${snapshot.map((el) => el.value).join(", ")}`);
        return;
      }
      setHighlight(i);
      setExplanation(`display() → visiting ${snapshot[i].value}`);
    }, 700 / speed);
  };

  const replay = () => {
    if (replaying || traversing || history.length === 0) return;
    let arr = SHARED ? [...SHARED] : [];
    const steps = [{ items: arr, text: "Replay started — rewound to the initial state." }];
    history.forEach((op, k) => {
      if (op.type === "enqueue") {
        const el = { id: `rp${k}`, value: op.value };
        arr = op.end === "front" ? [el, ...arr] : [...arr, el];
        steps.push({ items: arr, text: `Step ${k + 1}: inserted ${op.value} at ${op.end}.` });
      } else if (op.type === "dequeue") {
        const removed = op.end === "front" ? arr[0] : arr[arr.length - 1];
        arr = op.end === "front" ? arr.slice(1) : arr.slice(0, -1);
        steps.push({ items: arr, text: `Step ${k + 1}: deleted ${removed ? removed.value : ""} from ${op.end}.` });
      } else if (op.type === "reset") {
        arr = [];
        steps.push({ items: arr, text: `Step ${k + 1}: deque reset.` });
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
  const lastIdx = items.length - 1;

  return (
    <div ref={boxRef} data-testid="deque-visualizer" className="border border-ink bg-surface p-6 hard-shadow md:p-8">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">Deque · MAX</span>
          <input
            type="number"
            min="2"
            max="12"
            value={maxInput}
            onChange={(e) => changeMax(e.target.value)}
            onBlur={() => setMaxInput(String(max))}
            disabled={busy}
            data-testid="deque-max-input"
            className="w-14 border-2 border-ink bg-paper px-2 py-1 font-mono text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-ink/30 disabled:opacity-50"
          />
        </div>
        <span className="font-mono text-xs text-ink">size={items.length}</span>
      </div>

      <div className="flex min-h-[128px] items-center gap-3 overflow-x-auto border border-dashed border-ink/25 p-4">
        <AnimatePresence mode="popLayout">
          {items.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid w-full place-items-center font-mono text-xs uppercase tracking-[0.2em] text-ink"
            >
              Empty — insert at either end to begin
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
              className={`relative grid h-16 w-16 shrink-0 place-items-center border-2 border-ink transition-colors md:h-20 md:w-20 ${
                highlight === i ? "bg-signal/40" : "bg-paper"
              }`}
            >
              {i === 0 && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-enqueue px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                  front
                </span>
              )}
              {i === lastIdx && (
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-dequeue px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                  rear
                </span>
              )}
              <span className="font-mono text-lg font-bold text-ink md:text-xl">{el.value}</span>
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
          onKeyDown={(e) => e.key === "Enter" && insertRear()}
          placeholder="Value (blank = random)"
          data-testid="deque-value-input"
          className="w-44 border-2 border-ink bg-paper px-3 py-3 font-mono text-xs font-bold text-ink placeholder:font-normal placeholder:text-ink focus:outline-none focus:ring-2 focus:ring-ink/30"
        />
        <button onClick={insertFront} data-testid="deque-insertfront" className="flex items-center gap-2 bg-enqueue px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5">
          <ArrowLeftToLine size={15} /> Insert Front
        </button>
        <button onClick={insertRear} data-testid="deque-insertrear" className="flex items-center gap-2 bg-enqueue px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5">
          <ArrowRightToLine size={15} /> Insert Rear
        </button>
        <button onClick={deleteFront} data-testid="deque-deletefront" className="flex items-center gap-2 bg-dequeue px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5">
          <ArrowLeftToLine size={15} /> Delete Front
        </button>
        <button onClick={deleteRear} data-testid="deque-deleterear" className="flex items-center gap-2 bg-dequeue px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5">
          <ArrowRightToLine size={15} /> Delete Rear
        </button>
        <button onClick={peekFront} data-testid="deque-peekfront" className="flex items-center gap-2 border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <Eye size={15} /> Peek Front
        </button>
        <button onClick={peekRear} data-testid="deque-peekrear" className="flex items-center gap-2 border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <Eye size={15} /> Peek Rear
        </button>
        <button onClick={display} data-testid="deque-display" className="flex items-center gap-2 border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <List size={15} /> Display
        </button>
        <button onClick={checkEmpty} data-testid="deque-isempty" className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper">
          isEmpty?
        </button>
        <button onClick={checkFull} data-testid="deque-isfull" className="border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper">
          isFull?
        </button>
        <button onClick={reset} data-testid="deque-reset" className="flex items-center gap-2 border border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper">
          <RotateCcw size={15} /> Reset
        </button>
        <SpeedControl speed={speed} setSpeed={setSpeed} prefix="deque" />
      </div>
      <Explainer text={explanation} testId="deque-explainer" />
      <HistoryLog entries={history} onReplay={replay} replaying={replaying} prefix="deque" />
      <ShareBar
        param="deque"
        encode={() => items.map((el) => el.value).join(",")}
        targetRef={boxRef}
      />
      <p className="mt-5 font-sans text-sm leading-relaxed text-ink">
        A deque allows insertion and deletion at <b>both</b> the front and the rear.
        It can act as a queue (insertRear + deleteFront) or a stack (insertRear + deleteRear).
      </p>
        </div>
        <div className="min-w-0">
          <AlgoView algoKey={algo} algos={DEQUE_ALGOS} steps={DEQUE_STEPS} testId="deque-algo" />
        </div>
      </div>
    </div>
  );
};
