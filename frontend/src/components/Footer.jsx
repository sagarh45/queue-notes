export const Footer = () => (
  <footer className="border-t border-ink bg-white">
    <div className="mx-auto max-w-[1400px] px-6 py-16 md:px-10">
      <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center bg-ink text-paper font-mono text-sm font-bold">Q</span>
            <span className="font-heading text-lg font-extrabold tracking-tight">Queue Notes</span>
          </div>
          <p className="mt-4 font-sans text-sm leading-relaxed text-ink">
            An interactive study companion for the Queue data structure —
            Linear, Circular and Priority queues, visualized and coded in C.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">Sections</span>
            <ul className="mt-4 space-y-2 font-sans text-sm">
              <li><a href="#theory" className="hover:text-electric transition-colors">Theory</a></li>
              <li><a href="#linear" className="hover:text-electric transition-colors">Linear Queue</a></li>
              <li><a href="#circular" className="hover:text-electric transition-colors">Circular Queue</a></li>
              <li><a href="#priority" className="hover:text-electric transition-colors">Priority Queue</a></li>
              <li><a href="#deque" className="hover:text-electric transition-colors">Deque (not in syllabus)</a></li>
            </ul>
          </div>
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink">Concepts</span>
            <ul className="mt-4 space-y-2 font-mono text-sm text-ink">
              <li>FIFO</li>
              <li>Enqueue / Dequeue</li>
              <li>O(1) Operations</li>
              <li>Switch-case in C</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-2 border-t border-ink/10 pt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-ink md:flex-row md:items-center md:justify-between">
        <span>© {new Date().getFullYear()} Queue Notes — Data Structure Visualizer</span>
        <span>Built for students & interview prep</span>
      </div>
    </div>
  </footer>
);
