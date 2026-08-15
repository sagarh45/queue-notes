import { useEffect, useRef } from "react";
import { Play } from "lucide-react";

const SPEEDS = [
  { label: "0.5×", v: 0.5 },
  { label: "1×", v: 1 },
  { label: "2×", v: 2 },
];

export const SpeedControl = ({ speed, setSpeed, prefix }) => (
  <div className="ml-auto flex items-center border border-ink bg-paper" data-testid={`${prefix}-speed-control`}>
    <span className="px-2 font-mono text-[9px] uppercase tracking-widest text-ink">Speed</span>
    {SPEEDS.map((s) => (
      <button
        key={s.v}
        onClick={() => setSpeed(s.v)}
        data-testid={`${prefix}-speed-${s.v}`}
        className={`px-3 py-2 font-mono text-[11px] font-bold transition-colors ${
          speed === s.v ? "bg-ink text-paper" : "text-ink hover:bg-ink/10"
        }`}
      >
        {s.label}
      </button>
    ))}
  </div>
);

const TAGS = {
  enqueue: ["ENQ", "text-enqueue"],
  dequeue: ["DEQ", "text-dequeue"],
  peek: ["PEEK", "text-electric"],
  display: ["DISP", "text-ink"],
  check: ["CHK", "text-ink"],
};
const opTag = (type) => TAGS[type] || ["RST", "text-ink"];

export const HistoryLog = ({ entries, onReplay, replaying, prefix }) => {
  const listRef = useRef(null);
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [entries.length]);

  return (
    <div className="mt-4 border border-ink/30 bg-paper" data-testid={`${prefix}-history`}>
      <div className="flex items-center justify-between gap-3 border-b border-ink/20 px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink">
          Operation History · {entries.length} step{entries.length === 1 ? "" : "s"}
        </span>
        <button
          onClick={onReplay}
          disabled={replaying || entries.length === 0}
          data-testid={`${prefix}-replay`}
          className="flex items-center gap-1.5 border border-ink px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-electric hover:border-electric hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          <Play size={11} /> {replaying ? "Replaying…" : "Replay Session"}
        </button>
      </div>
      {entries.length === 0 ? (
        <p className="px-4 py-3 font-mono text-[11px] text-ink">
          No operations yet — every step you take is logged here.
        </p>
      ) : (
        <ol ref={listRef} className="max-h-40 overflow-y-auto px-4 py-2">
          {entries.map((e, i) => {
            const [tag, color] = opTag(e.type);
            return (
              <li key={e.id} className="flex gap-3 border-b border-ink/10 py-1.5 font-mono text-[11px] last:border-0">
                <span className="text-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className={`w-10 shrink-0 font-bold ${color}`}>{tag}</span>
                <span className="text-ink">{e.text}</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};
