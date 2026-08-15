import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";

const HERO_BG =
  "https://images.unsplash.com/photo-1491183672482-d0af0e44929d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwyfHxtaW5pbWFsaXN0JTIwdGVjaG5pY2FsJTIwZ3JpZCUyMHBhcGVyfGVufDB8fHx3aGl0ZXwxNzg2NzY3NDc4fDA&ixlib=rb-4.1.0&q=85";

const lineVariants = {
  hidden: { y: "110%" },
  show: (i) => ({
    y: "0%",
    transition: { duration: 0.9, delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

const WORDS = ["QUEUE", "DATA", "STRUCTURES"];

export const Hero = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 120]);
  const opacity = useTransform(scrollY, [0, 400], [0.18, 0]);

  return (
    <section id="top" className="relative min-h-screen overflow-hidden blueprint">
      <motion.img
        src={HERO_BG}
        alt=""
        style={{ opacity, y }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-multiply"
      />

      <div className="relative mx-auto flex min-h-screen max-w-[1400px] flex-col justify-center px-6 pt-28 md:px-10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8 flex items-center gap-3"
        >
          <span className="h-px w-12 bg-ink" />
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-ink">
            Visual Guide · C Programming · FIFO
          </span>
        </motion.div>

        <h1 className="font-heading font-black leading-[0.85] tracking-tighter text-ink">
          {WORDS.map((w, i) => (
            <span key={w} className="mask-line">
              <motion.span
                custom={i}
                variants={lineVariants}
                initial="hidden"
                animate="show"
                className="block text-6xl sm:text-7xl md:text-8xl lg:text-[9rem]"
                style={i === 0 ? { color: "#0033FF" } : undefined}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7 }}
          className="mt-10 max-w-xl font-sans text-base leading-relaxed text-ink md:text-lg"
        >
          An interactive, end-to-end visualization of Linear, Circular and Priority
          queues — every concept and algorithm animated so it finally clicks.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.7 }}
          className="mt-12 flex flex-wrap items-center gap-4"
        >
          <a
            href="#theory"
            data-testid="hero-start-btn"
            className="group flex items-center gap-3 bg-ink px-8 py-4 font-mono text-xs uppercase tracking-[0.2em] text-paper hard-shadow transition-transform hover:-translate-y-1"
          >
            Start Learning
            <ArrowDown size={15} className="transition-transform group-hover:translate-y-0.5" />
          </a>
          <a
            href="#playground"
            data-testid="hero-code-btn"
            className="border border-ink px-8 py-4 font-mono text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            Open Live Compiler
          </a>
        </motion.div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-ink">
          <span>Scroll to explore</span>
          <span>FIFO — First In, First Out</span>
        </div>
      </div>
    </section>
  );
};
