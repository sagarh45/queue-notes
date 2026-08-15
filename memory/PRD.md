# Queue Data Structure Visualizer — PRD

## Original Problem Statement
Build a complete visualization website for the Queue Data Structure covering Linear Queue, Circular Queue, and Priority Queue — with concept visualizations, all algorithms and functions code, a complete switch-case based queue operations program in C, and detailed, complete theory notes.

## User Choices
- Audience: Both (students learning DSA + exam/interview prep)
- Visualizations: All (animated enqueue/dequeue, circular rotating ring, priority auto-reorder)
- C code: copy button + syntax highlighting
- Style: Clean & modern (light theme)
- Backend: none — pure frontend static site

## Architecture
- Pure frontend React SPA (no backend, no DB).
- Stack: React 19, Tailwind, framer-motion (motion + scroll reveals + layout animations), lenis (smooth momentum scroll), sonner (toasts), lucide-react (icons).
- Design: "Swiss Brutalist / Technical Precision" light theme — Cabinet Grotesk headings, IBM Plex Sans body, JetBrains Mono code; hard neo-brutalist shadows, blueprint grid, grain overlay.

## Components
- Hero (kinetic masked line-by-line reveal, parallax bg, CTAs)
- Marquee (editorial ribbon)
- TheorySection (4 numbered manifesto chapters)
- QueueSection x3 (Linear/Circular/Priority): Key Concepts, Algorithm, Complexity table, Advantages/Limitations, full C CodeBlock
- LinearQueueVisualizer (MAX=6 array, front/rear pointers, overflow trap demo)
- CircularQueueVisualizer (MAX=8 polar ring, modulo wrap)
- PriorityQueueVisualizer (sorted insertion, layout reorder animation)
- CodeBlock (custom C tokenizer syntax highlighting + line numbers + copy-to-clipboard toast)
- FullProgram (complete switch-case menu-driven C program)
- Footer

## Implemented (2026-06)
- All three interactive visualizers with enqueue/dequeue/overflow/underflow/reset + toasts
- Four syntax-highlighted C programs with working copy buttons (linear, circular, priority, full switch-case menu)
- Complete theory notes, algorithms, complexity, pros/cons per queue type
- Award-level motion: Lenis smooth scroll, framer-motion reveals, kinetic hero
- Tested end-to-end (frontend): 100% pass, 0 console errors

## Backlog (P1/P2)
- P1: Step-by-step "play" mode that auto-runs an example sequence
- P2: Editable priority input (currently random); user-entered enqueue values
- P2: Dark "code editor" theme toggle
- P2: Quick self-check quiz (would need backend for progress)

## Next Tasks
- Await user feedback / feature requests

## Update — June 2026: Custom Input Values
- All three visualizers now accept a typed value (0–999) via input field; blank input = random value (unchanged behavior)
- Priority queue additionally has a Priority 1–5 dropdown (blank = random priority)
- Enter key triggers enqueue; invalid input shows toast error
- Verified via browser automation (typed values appear in all three queues)

## Update — June 2026: Step Explainer + Share Snapshot
- Live plain-English caption (Explainer) in all 3 visualizers: explains front/rear moves, modulo wrap math, priority slotting, overflow/underflow reasons on every operation
- ShareBar per visualizer: "Copy Share Link" (state encoded in URL query params linear/circular/priority, restored on load) and "Save PNG" (html-to-image snapshot download)
- New file: /app/frontend/src/components/StepShare.jsx; added dependency html-to-image
- Verified via browser automation: explainer texts, link copy+restore round-trip, PNG download

## Update — June 2026: Operation History + Speed Control
- Scrollable Operation History log per visualizer (ENQ/DEQ/RST tagged, auto-scrolls) with "Replay Session" button that rewinds to the initial state and replays every recorded step with live explainer captions; controls disabled during replay
- Speed control (0.5×/1×/2×) per visualizer scales framer-motion transitions and replay pacing
- New file: /app/frontend/src/components/HistoryControls.jsx (SpeedControl + HistoryLog)
- Verified via browser automation: log entries, replay round-trip fidelity (linear + priority), speed switch, circular logging

## Update — June 2026: All Queue Operations in Visualizers
- Added Peek (front highlight + read-only explainer), Display (animated element-by-element traversal, modulo-wrapping on circular), isEmpty? and isFull? (condition-check explainers) to all 3 visualizers
- History log now tags PEEK/DISP/CHK ops; Replay handles non-mutating ops (text-only steps); controls disabled during traversal
- Tested via testing_agent (iteration_2.json): 10/10 scenarios pass, 0 console errors

## Update — June 2026: Compare Mode (Linear vs Circular)
- New dark "VS" section (#compare, nav link added) with side-by-side linear + circular queues (MAX=6) driven by one control panel: Enqueue Both, Dequeue Both, Reset, Run Waste Demo
- Wasted linear slots shown with red diagonal stripes + WASTE label; live stats (used/free/wasted/rejected) per queue; verdict banner appears when linear rejects while circular accepts
- Scripted demo: 6 enqueues → 3 dequeues → 3 enqueues — linear rejects all 3, circular wraps and accepts all
- New file: /app/frontend/src/components/CompareMode.jsx; App.js + Navbar.jsx updated
- Bug fixed during build: App.js corruption from an earlier edit (orphan JSX after export) broke webpack; also required frontend restart to rebuild stale Tailwind JIT CSS (bg-ink missing)
- Verified via browser automation: demo end-state, stats, verdict, manual ops post-demo, nav link

## Update — June 2026: Compare Share
- ShareBar added to Compare Mode (dark variant): "Copy Share Link" encodes both queues + rejected count in ?compare= URL param (verdict banner restores too); "Save PNG" captures both panels + verdict on dark background
- StepShare.jsx ShareBar now supports dark + bgColor props (light visualizers unchanged)
- Verified via browser automation: link round-trip restored exact state (wasted 3 / rejected 3 / verdict shown), PNG download OK

## Update — June 2026: Per-Op Algorithm + Live Compiler + Dynamic MAX + Exam Theory (Msg 105)
- **Per-operation algorithm display**: new AlgoView.jsx renders a WHITE-background, syntax-highlighted C snippet inside each visualizer. Blank ("Click any operation…") until an op button is clicked; clicking Enqueue/Dequeue/Peek/Display/isEmpty/isFull reveals that exact function with a Copy button. Snippets in content.js: LINEAR_ALGOS, CIRCULAR_ALGOS, PRIORITY_ALGOS. Light token CSS classes (tokl-*) added to index.css; shared tokenizer extracted to lib/highlight.js (CodeBlock refactored to reuse it).
- **Dynamic MAX size (2–12)**: each visualizer has a MAX number input (linear-max-input / circular-max-input / priority-max-input) that resizes and resets the queue. Defaults Linear=6, Circular=8, Priority=6. Circular cell shrunk to h-12 to fit up to 12 on the ring.
- **Live C Compiler / Code Playground** (#playground, nav link added): dedicated dark section, lib/runner.js calls the keyless CORS-enabled Wandbox API (gcc-13.2.0-c) with 30s AbortController timeout. Editable code + stdin, sample switcher (Linear/Circular/Priority/Menu), Compile&Run, Reset, output panel splitting compile errors / stdout / stderr. NOTE: Piston public API is now whitelist-only (2/15/2026) — Wandbox used instead, no key required.
- **Exam-ready Theory** (all professional English): TheorySection rewritten — 6 detailed chapters (definition/FIFO, front&rear, core ops, overflow&underflow, array vs linked list, applications) + 4 queue-type cards + Queue-vs-Stack table + 5-item exam Q&A quick revision.
- Tested via testing_agent iteration_3.json: 100% (13/13) frontend scenarios PASS, 0 bugs. Wandbox compile verified live in-browser.

## Update — June 2026: Tabbed Algorithm + IDE Editor + Deque (4th type)
- **Tabbed Algorithm panel**: AlgoView.jsx rewritten — an all-white panel with a TAB ROW of every operation; clicking a tab (or running that op in the visualizer, which auto-syncs the tab) shows that operation's C function code, syntax-highlighted. Applied to all four visualizers (linear/circular/priority/deque). Testids: {prefix}-algo-tabs, {prefix}-algo-tab-{key.toLowerCase()}.
- **IDE-style Playground editor**: new CodeEditor.jsx gives the Code Playground a line-number gutter + live syntax highlighting (transparent caret-visible <textarea> layered over a highlighted <pre>, scroll-synced via transform; Tab inserts 4 spaces). Replaced the plain textarea in CodePlayground.jsx.
- **Deque visualizer (4th type)**: new DequeVisualizer.jsx — Double-Ended Queue with insertFront/insertRear/deleteFront/deleteRear/peekFront/peekRear/isEmpty/isFull/display/reset, FRONT (green) & REAR (red) badges, custom value + MAX (2-12), Explainer, tabbed AlgoView (DEQUE_ALGOS, 9 tabs), History + Replay, Speed, Share. Added DEQUE_CODE + DEQUE_ALGOS to content.js, DEQUE section (index 04) in App.js, Deque nav link, and a Deque sample in the Playground.
- **UX fix**: reset() now clears the Operation History in all four visualizers so Replay-after-Reset starts blank (was replaying old ops).
- Tested via testing_agent iteration_4.json: 100% frontend PASS, 0 bugs; Wandbox live-compiled the new Deque sample and the Menu sample successfully. Reset-clears-history verified.

## Note on integrations
- Piston public API became whitelist-only (2/15/2026); the live C compiler uses the keyless, CORS-enabled **Wandbox** API (gcc-13.2.0-c) via lib/runner.js with a 30s AbortController timeout.

## Update — June 2026: Algorithm reference moved BESIDE visualizer (steps + code)
- Per user request, each visualizer is now a full-width two-column layout: LEFT = visualizer (array/ring/list + controls + explainer + history + share); RIGHT = "Operation Reference" panel sitting beside it.
- AlgoView rewritten (all white): operation TABS on top → operation-wise ALGORITHM steps (numbered) → operation-wise FUNCTION CODE (syntax-highlighted) + Copy. Clicking a tab or running an op in the visualizer selects it.
- Added *_STEPS maps (LINEAR/CIRCULAR/PRIORITY/DEQUE_STEPS) to content.js for the numbered algorithm steps (kept separate from the existing code objects to avoid touching them).
- QueueSection restructured: visualizer full-width; Key Concepts + generic Algorithm now render in a 2-col row below it.
- Verified via screenshots across all 4 visualizers: side-by-side layout renders, tabs switch, steps + code both show. App compiles clean.
