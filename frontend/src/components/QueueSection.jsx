import { Reveal } from "./Reveal";
import { CodeBlock } from "./CodeBlock";
import { Check, X } from "lucide-react";

export const QueueSection = ({
  id, index, label, title, tagline, notes = [], algorithm = [],
  complexity = [], pros = [], cons = [], Visualizer, code, filename, alt = false,
}) => (
  <section
    id={id}
    className={`relative border-t border-ink ${alt ? "bg-surface-alt" : "bg-white"}`}
  >
    <div className="mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-32">
      {/* header */}
      <Reveal>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-5 md:gap-8">
            <span className="font-heading text-6xl font-black leading-none text-electric md:text-8xl">{index}</span>
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-ink">{label}</span>
              <h2 className="mt-2 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">{title}</h2>
            </div>
          </div>
          <p className="max-w-sm font-sans text-base leading-relaxed text-ink">{tagline}</p>
        </div>
      </Reveal>

      {/* visualizer (full width; algorithm reference sits beside it) */}
      <Reveal className="mt-16" delay={0.05}>
        <Visualizer />
      </Reveal>

      {/* theory */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Reveal delay={0.1}>
            <div className="border border-ink bg-surface p-6 md:p-8">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-electric">Key Concepts</h3>
              <ul className="mt-5 space-y-5">
                {notes.map((n, i) => (
                  <li key={i}>
                    <p className="font-heading text-base font-bold">{n.h}</p>
                    <p className="mt-1 font-sans text-sm leading-relaxed text-ink">{n.p}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="border border-ink bg-white p-6 md:p-8">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-electric">Algorithm</h3>
              <ol className="mt-5 space-y-3">
                {algorithm.map((step, i) => (
                  <li key={i} className="flex gap-4 font-mono text-sm">
                    <span className="font-bold text-electric">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-ink">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
      </div>

      {/* complexity + pros/cons */}
      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <Reveal>
          <div className="h-full border border-ink bg-surface p-6 md:p-8">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-electric">Complexity</h3>
            <table className="mt-5 w-full font-mono text-sm">
              <tbody>
                {complexity.map((c) => (
                  <tr key={c.op} className="border-b border-ink/10 last:border-0">
                    <td className="py-2 text-ink">{c.op}</td>
                    <td className="py-2 text-right font-bold text-ink">{c.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
        <Reveal delay={0.05}>
          <div className="h-full border border-ink bg-surface p-6 md:p-8">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-enqueue">Advantages</h3>
            <ul className="mt-5 space-y-3">
              {pros.map((p, i) => (
                <li key={i} className="flex gap-3 font-sans text-sm text-ink">
                  <Check size={16} className="mt-0.5 shrink-0 text-enqueue" /> {p}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="h-full border border-ink bg-surface p-6 md:p-8">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-dequeue">Limitations</h3>
            <ul className="mt-5 space-y-3">
              {cons.map((c, i) => (
                <li key={i} className="flex gap-3 font-sans text-sm text-ink">
                  <X size={16} className="mt-0.5 shrink-0 text-dequeue" /> {c}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      {/* code */}
      <Reveal className="mt-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-8 bg-ink" />
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-ink">Full C Implementation</span>
        </div>
        <CodeBlock code={code} filename={filename} testId={`${id}-code`} />
      </Reveal>
    </div>
  </section>
);
