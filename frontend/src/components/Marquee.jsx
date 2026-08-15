const ITEMS = [
  "LINEAR QUEUE",
  "CIRCULAR QUEUE",
  "PRIORITY QUEUE",
  "ENQUEUE",
  "DEQUEUE",
  "FIFO",
  "C PROGRAMMING",
  "O(1) OPERATIONS",
];

export const Marquee = () => {
  const line = [...ITEMS, ...ITEMS];
  return (
    <div className="border-y border-ink bg-surface-alt py-4 overflow-hidden" data-testid="marquee">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {line.map((it, i) => (
              <span key={`${k}-${i}`} className="flex items-center font-mono text-sm uppercase tracking-[0.2em] text-ink">
                <span className="px-6">{it}</span>
                <span className="text-electric">//</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
