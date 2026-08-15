import { useEffect } from "react";
import Lenis from "lenis";
import "@/App.css";
import { Toaster } from "@/components/ui/sonner";

import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { TheorySection } from "@/components/TheorySection";
import { QueueSection } from "@/components/QueueSection";
import { CompareMode } from "@/components/CompareMode";
import { CodePlayground } from "@/components/CodePlayground";
import { Footer } from "@/components/Footer";
import { LinearQueueVisualizer } from "@/components/LinearQueueVisualizer";
import { CircularQueueVisualizer } from "@/components/CircularQueueVisualizer";
import { PriorityQueueVisualizer } from "@/components/PriorityQueueVisualizer";
import { DequeVisualizer } from "@/components/DequeVisualizer";
import { LINEAR_CODE, CIRCULAR_CODE, PRIORITY_CODE, DEQUE_CODE } from "@/lib/content";

const LINEAR = {
  id: "linear", index: "01", label: "Type One", title: "Linear Queue",
  tagline: "The textbook queue: a straight array with two pointers marching in one direction.",
  Visualizer: LinearQueueVisualizer, code: LINEAR_CODE, filename: "linear_queue.c",
  notes: [
    { h: "Two moving pointers", p: "front and rear both start at -1. rear advances on enqueue, front advances on dequeue." },
    { h: "Strict FIFO order", p: "The first value inserted is always the first value removed — no reordering." },
    { h: "The overflow trap", p: "Once rear hits MAX-1 the queue reports full, even if dequeues left gaps at the start." },
  ],
  algorithm: [
    "If rear == MAX-1 → Overflow, stop.",
    "If front == -1 → set front = 0.",
    "Increment rear, store value at queue[rear].",
    "Dequeue: if empty → Underflow; else read queue[front], increment front.",
    "If front > rear → reset front = rear = -1.",
  ],
  complexity: [
    { op: "Enqueue", time: "O(1)" },
    { op: "Dequeue", time: "O(1)" },
    { op: "Peek", time: "O(1)" },
    { op: "Space", time: "O(n)" },
  ],
  pros: ["Trivial to implement", "Constant-time insert & delete", "Predictable FIFO ordering"],
  cons: ["Wastes freed front slots", "False overflow after dequeues", "Fixed capacity with arrays"],
};

const CIRCULAR = {
  id: "circular", index: "02", label: "Type Two", title: "Circular Queue", alt: true,
  tagline: "Bend the array into a ring so freed slots are reused — the fix for linear-queue waste.",
  Visualizer: CircularQueueVisualizer, code: CIRCULAR_CODE, filename: "circular_queue.c",
  notes: [
    { h: "Wrap with modulo", p: "rear = (rear + 1) % MAX lets the pointer loop back to index 0 automatically." },
    { h: "Full vs empty", p: "Full when (rear + 1) % MAX == front. Empty when front == -1." },
    { h: "Zero waste", p: "Every freed slot is reused, so the ring stays full-capacity at all times." },
  ],
  algorithm: [
    "If (rear+1) % MAX == front → Overflow.",
    "If front == -1 → set front = 0.",
    "rear = (rear + 1) % MAX, store the value.",
    "Dequeue: read queue[front].",
    "If front == rear → reset; else front = (front + 1) % MAX.",
  ],
  complexity: [
    { op: "Enqueue", time: "O(1)" },
    { op: "Dequeue", time: "O(1)" },
    { op: "Display", time: "O(n)" },
    { op: "Space", time: "O(n)" },
  ],
  pros: ["Reuses every slot", "No false overflow", "Ideal for fixed-size buffers"],
  cons: ["Modulo logic is trickier", "Full/empty check needs care", "Still fixed capacity"],
};

const PRIORITY = {
  id: "priority", index: "03", label: "Type Three", title: "Priority Queue",
  tagline: "Order by importance, not arrival — the highest-priority element always leaves first.",
  Visualizer: PriorityQueueVisualizer, code: PRIORITY_CODE, filename: "priority_queue.c",
  notes: [
    { h: "Priority beats arrival", p: "Each element stores a priority value; a lower number means higher priority here." },
    { h: "Sorted insertion", p: "On enqueue the element slides into its correct position, keeping the array ordered." },
    { h: "Front is best", p: "Dequeue always removes index 0 — the highest-priority element in the queue." },
  ],
  algorithm: [
    "If size == MAX → Overflow.",
    "Scan from the end; shift lower-priority items right.",
    "Insert the new element at its sorted position.",
    "Dequeue: remove queue[0] (highest priority).",
    "Shift the remaining elements one step left.",
  ],
  complexity: [
    { op: "Enqueue (array)", time: "O(n)" },
    { op: "Dequeue", time: "O(n)" },
    { op: "Peek", time: "O(1)" },
    { op: "Heap variant", time: "O(log n)" },
  ],
  pros: ["Serves by importance", "Great for scheduling", "Peek is instant"],
  cons: ["Sorted insert is O(n)", "More bookkeeping", "Heap needed for scale"],
};

const DEQUE = {
  id: "deque", index: "04", label: "Type Four · Not in syllabus", title: "Double-Ended Queue (Deque)", alt: true,
  tagline: "Insert and delete at BOTH ends — one structure that can behave as a queue or a stack. (Not in syllabus — extra practice.)",
  Visualizer: DequeVisualizer, code: DEQUE_CODE, filename: "deque.c",
  notes: [
    { h: "Both ends are open", p: "insertFront / deleteFront work on the front; insertRear / deleteRear work on the rear." },
    { h: "Queue or stack", p: "insertRear + deleteFront behaves like a FIFO queue; insertRear + deleteRear behaves like a LIFO stack." },
    { h: "Circular storage", p: "The array is treated as a ring so both ends can grow and shrink without wasting slots." },
  ],
  algorithm: [
    "insertFront: if full → Overflow; else wrap front left and store.",
    "insertRear: if full → Overflow; else wrap rear right and store.",
    "deleteFront: if empty → Underflow; else read front, advance it.",
    "deleteRear: if empty → Underflow; else read rear, step it back.",
    "isFull covers both wrap conditions; isEmpty is front == -1.",
  ],
  complexity: [
    { op: "Insert (either end)", time: "O(1)" },
    { op: "Delete (either end)", time: "O(1)" },
    { op: "Peek (either end)", time: "O(1)" },
    { op: "Space", time: "O(n)" },
  ],
  pros: ["Insert & delete at both ends", "Models queue AND stack", "All ops are O(1)"],
  cons: ["Trickier wrap logic", "Four pointer cases to handle", "Still fixed capacity (array)"],
};

function App() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let raf;
    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="App">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <TheorySection />
        <QueueSection {...LINEAR} />
        <QueueSection {...CIRCULAR} />
        <CompareMode />
        <QueueSection {...PRIORITY} />
        <QueueSection {...DEQUE} />
        <CodePlayground />
      </main>
      <Footer />
      <Toaster position="bottom-right" />
    </div>
  );
}

export default App;
