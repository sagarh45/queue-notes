import { CHAPTERS, QUEUE_TYPES, QUEUE_VS_STACK, EXAM_QA } from "../lib/content";
import { Reveal } from "./Reveal";

export const TheorySection = () => (
  <section id="theory" className="relative mx-auto max-w-[1400px] px-6 py-24 md:px-10 md:py-36">
    <Reveal>
      <div className="mb-16 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-electric">The Notes</span>
          <h2 className="mt-3 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Theory, exam-ready.
          </h2>
        </div>
        <p className="max-w-md font-sans text-base leading-relaxed text-ink">
          Clear definitions, pointer rules, operations, error cases, and revision cards —
          written so you can revise fast before a lab, viva, or written exam.
        </p>
      </div>
    </Reveal>

    <div className="grid grid-cols-1 gap-px border border-ink bg-ink md:grid-cols-2">
      {CHAPTERS.map((c, i) => (
        <Reveal key={c.n} delay={(i % 2) * 0.08}>
          <article
            data-testid={`chapter-${c.n}`}
            className="group h-full bg-surface p-8 transition-colors hover:bg-surface-alt md:p-12"
          >
            <div className="flex items-start gap-6">
              <span className="font-heading text-5xl font-black leading-none text-ink transition-colors group-hover:text-electric md:text-6xl">
                {c.n}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-xl font-bold md:text-2xl">{c.title}</h3>
                <p className="mt-4 font-sans text-base leading-relaxed text-ink">{c.body}</p>
                {c.points?.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-ink/10 pt-5">
                    {c.points.map((p) => (
                      <li key={p} className="flex gap-3 font-sans text-sm leading-snug text-ink">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-electric" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </article>
        </Reveal>
      ))}
    </div>

    <Reveal className="mt-20">
      <div className="mb-8 flex items-center gap-3">
        <span className="h-px w-8 bg-ink" />
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-ink">The Four Types</span>
      </div>
    </Reveal>
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      {QUEUE_TYPES.map((t, i) => (
        <Reveal key={t.name} delay={i * 0.05}>
          <div data-testid={`qtype-${i}`} className="h-full border border-ink bg-surface p-6 hard-shadow">
            <span className="font-mono text-xs font-bold text-electric">{String(i + 1).padStart(2, "0")}</span>
            <h4 className="mt-2 font-heading text-lg font-bold">{t.name}</h4>
            <p className="mt-3 font-sans text-sm leading-relaxed text-ink">{t.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>

    <Reveal className="mt-20">
      <div className="mb-8 flex items-center gap-3">
        <span className="h-px w-8 bg-ink" />
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-ink">Queue vs Stack</span>
      </div>
      <div className="overflow-x-auto border border-ink bg-surface" data-testid="queue-vs-stack">
        <table className="w-full border-collapse font-mono text-sm">
          <thead>
            <tr className="bg-ink text-paper">
              <th className="px-5 py-4 text-left font-bold uppercase tracking-[0.15em]">Aspect</th>
              <th className="px-5 py-4 text-left font-bold uppercase tracking-[0.15em] text-signal">Queue</th>
              <th className="px-5 py-4 text-left font-bold uppercase tracking-[0.15em]">Stack</th>
            </tr>
          </thead>
          <tbody>
            {QUEUE_VS_STACK.map((row, i) => (
              <tr key={row.a} className={i % 2 ? "bg-surface-alt" : "bg-surface"}>
                <td className="border-t border-ink/10 px-5 py-3.5 font-bold text-ink">{row.a}</td>
                <td className="border-t border-ink/10 px-5 py-3.5 text-ink">{row.q}</td>
                <td className="border-t border-ink/10 px-5 py-3.5 text-ink">{row.s}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>

    <Reveal className="mt-20">
      <div className="mb-8 flex items-center gap-3">
        <span className="h-px w-8 bg-ink" />
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-ink">Quick Revision · Exam Q&amp;A</span>
      </div>
    </Reveal>
    <div className="grid grid-cols-1 gap-px border border-ink bg-ink md:grid-cols-2">
      {EXAM_QA.map((item, i) => (
        <Reveal key={i} delay={(i % 2) * 0.06}>
          <div data-testid={`exam-qa-${i}`} className="h-full bg-surface p-7 md:p-8">
            <p className="font-heading text-base font-bold text-ink">Q. {item.q}</p>
            <p className="mt-3 font-sans text-sm leading-relaxed text-ink">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-electric">Ans — </span>
              {item.a}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);
