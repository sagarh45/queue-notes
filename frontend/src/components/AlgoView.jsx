import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, ListOrdered, Copy } from "lucide-react";
import { toast } from "sonner";
import { highlightLine } from "../lib/highlight";

// Tabbed, all-white panel meant to sit BESIDE the visualizer. Each operation is
// a tab; selecting it shows that operation's algorithm STEPS (top) and its C
// function CODE (below). Also auto-syncs when an op is run in the visualizer.
export const AlgoView = ({ algoKey, algos, steps = {}, testId, accent = "text-electric" }) => {
  const keys = Object.keys(algos);
  const [tab, setTab] = useState(keys[0]);

  useEffect(() => {
    if (algoKey && algos[algoKey]) setTab(algoKey);
  }, [algoKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = algos[tab] || algos[keys[0]];
  const activeSteps = steps[tab] || [];
  const label = (k) => algos[k].title.replace(/\(.*\)/, "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      toast.success("Code copied", { description: active.title });
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="flex h-full flex-col border-2 border-ink bg-white" data-testid={testId}>
      {/* header */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-ink bg-white px-4 py-2.5">
        <span className={`font-mono text-[11px] font-bold uppercase tracking-[0.2em] ${accent}`}>
          Operation Reference
        </span>
      </div>

      {/* operation tabs */}
      <div className="flex flex-wrap gap-1 border-b border-ink/15 bg-white px-2 py-2" data-testid={testId ? `${testId}-tabs` : undefined}>
        {keys.map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            data-testid={testId ? `${testId}-tab-${k.toLowerCase()}` : undefined}
            className={`px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
              tab === k ? "bg-ink text-white" : "text-ink hover:bg-ink/10"
            }`}
          >
            {label(k)}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="flex flex-1 flex-col"
        >
          {/* algorithm steps */}
          <div className="border-b border-ink/15 bg-white px-4 py-4" data-testid={testId ? `${testId}-steps` : undefined}>
            <div className="mb-3 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink">
              <ListOrdered size={13} /> Algorithm · {active.title}
            </div>
            <ol className="space-y-2">
              {activeSteps.map((s, i) => (
                <li key={i} className="flex gap-3 font-sans text-[13px] leading-relaxed text-ink">
                  <span className={`font-mono text-xs font-bold ${accent}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* function code */}
          <div className="flex-1 bg-white">
            <div className="flex items-center justify-between border-b border-ink/15 px-4 py-2">
              <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink">
                <Code2 size={13} /> Function Code
              </span>
              <button
                onClick={copy}
                data-testid={testId ? `${testId}-copy` : undefined}
                className="flex items-center gap-1.5 border border-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <Copy size={11} /> Copy
              </button>
            </div>
            <div className="overflow-x-auto px-4 py-4">
              <pre className="font-mono text-[13px] leading-6 text-ink">
                {active.code.split("\n").map((ln, i) => (
                  <div key={i} dangerouslySetInnerHTML={{ __html: highlightLine(ln, "tokl") || " " }} />
                ))}
              </pre>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
