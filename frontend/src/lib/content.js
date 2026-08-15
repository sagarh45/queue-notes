// All theory notes + C program strings for the Queue visualizer site.

export const LINEAR_CODE = `#include <stdio.h>
#include <stdlib.h>
#define MAX 5

int queue[MAX];
int front = -1, rear = -1;

// Insert an element at the REAR of the queue
void enqueue(int value) {
    if (rear == MAX - 1) {
        printf("Queue Overflow! Cannot insert %d\\n", value);
        return;
    }
    if (front == -1)
        front = 0;
    rear++;
    queue[rear] = value;
    printf("Inserted %d\\n", value);
}

// Remove an element from the FRONT of the queue
int dequeue() {
    if (front == -1 || front > rear) {
        printf("Queue Underflow! Queue is empty\\n");
        return -1;
    }
    int value = queue[front];
    front++;
    if (front > rear)
        front = rear = -1;   // reset pointers when queue becomes empty
    return value;
}

// Return the FRONT element without removing it
int peek() {
    if (front == -1 || front > rear) {
        printf("Queue is empty\\n");
        return -1;
    }
    return queue[front];
}

// Traverse and print all elements
void display() {
    if (front == -1 || front > rear) {
        printf("Queue is empty\\n");
        return;
    }
    printf("Queue: ");
    for (int i = front; i <= rear; i++)
        printf("%d ", queue[i]);
    printf("\\n");
}

int main() {
    int choice, value;
    while (1) {
        printf("\\n1.Enqueue  2.Dequeue  3.Peek  4.Display  5.Exit\\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);
        printf("%d\\n", choice);
        switch (choice) {
            case 1:
                printf("Enter value: ");
                scanf("%d", &value);
                printf("%d\\n", value);
                enqueue(value);
                break;
            case 2:
                value = dequeue();
                if (value != -1)
                    printf("Deleted %d\\n", value);
                break;
            case 3:
                value = peek();
                if (value != -1)
                    printf("Front element: %d\\n", value);
                break;
            case 4:
                display();
                break;
            case 5:
                exit(0);
            default:
                printf("Invalid choice!\\n");
        }
    }
    return 0;
}`;

export const CIRCULAR_CODE = `#include <stdio.h>
#include <stdlib.h>
#define MAX 5

int queue[MAX];
int front = -1, rear = -1;

// The queue is full when the next slot after rear is the front
int isFull() {
    return (front == (rear + 1) % MAX);
}

// The queue is empty when front has never moved
int isEmpty() {
    return (front == -1);
}

// Insert wrapping around the array using modulo
void enqueue(int value) {
    if (isFull()) {
        printf("Queue Overflow!\\n");
        return;
    }
    if (front == -1)
        front = 0;
    rear = (rear + 1) % MAX;   // wrap around
    queue[rear] = value;
    printf("Inserted %d\\n", value);
}

// Remove from front, wrapping around the array
int dequeue() {
    if (isEmpty()) {
        printf("Queue Underflow!\\n");
        return -1;
    }
    int value = queue[front];
    if (front == rear)
        front = rear = -1;          // last element removed
    else
        front = (front + 1) % MAX;  // wrap around
    return value;
}

// Traverse circularly from front to rear
void display() {
    if (isEmpty()) {
        printf("Queue is empty\\n");
        return;
    }
    printf("Queue: ");
    int i = front;
    while (1) {
        printf("%d ", queue[i]);
        if (i == rear)
            break;
        i = (i + 1) % MAX;
    }
    printf("\\n");
}

int main() {
    int choice, value;
    while (1) {
        printf("\\n1.Enqueue  2.Dequeue  3.Display  4.Exit\\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);
        printf("%d\\n", choice);
        switch (choice) {
            case 1:
                printf("Enter value: ");
                scanf("%d", &value);
                printf("%d\\n", value);
                enqueue(value);
                break;
            case 2:
                value = dequeue();
                if (value != -1)
                    printf("Deleted %d\\n", value);
                break;
            case 3:
                display();
                break;
            case 4:
                exit(0);
            default:
                printf("Invalid choice!\\n");
        }
    }
    return 0;
}`;

export const PRIORITY_CODE = `#include <stdio.h>
#include <stdlib.h>
#define MAX 5

// Each element carries its own priority (lower number = higher priority)
typedef struct {
    int data;
    int priority;
} Element;

Element queue[MAX];
int size = 0;

// Insert keeping the array sorted by priority (highest priority at index 0)
void enqueue(int data, int priority) {
    if (size == MAX) {
        printf("Priority Queue is full!\\n");
        return;
    }
    int i = size - 1;
    // shift lower priority elements one step right
    while (i >= 0 && queue[i].priority > priority) {
        queue[i + 1] = queue[i];
        i--;
    }
    queue[i + 1].data = data;
    queue[i + 1].priority = priority;
    size++;
    printf("Inserted %d (priority %d)\\n", data, priority);
}

// Remove the highest priority element (always at the front)
int dequeue() {
    if (size == 0) {
        printf("Priority Queue is empty!\\n");
        return -1;
    }
    int data = queue[0].data;
    for (int i = 0; i < size - 1; i++)
        queue[i] = queue[i + 1];   // shift everyone left
    size--;
    return data;
}

// Print elements (highest priority first)
void display() {
    if (size == 0) {
        printf("Priority Queue is empty!\\n");
        return;
    }
    printf("Queue (data:priority): ");
    for (int i = 0; i < size; i++)
        printf("%d:%d ", queue[i].data, queue[i].priority);
    printf("\\n");
}

int main() {
    int choice, data, priority;
    while (1) {
        printf("\\n1.Enqueue  2.Dequeue  3.Display  4.Exit\\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);
        printf("%d\\n", choice);
        switch (choice) {
            case 1:
                printf("Enter data and priority: ");
                scanf("%d %d", &data, &priority);
                printf("%d %d\\n", data, priority);
                enqueue(data, priority);
                break;
            case 2:
                data = dequeue();
                if (data != -1)
                    printf("Removed %d\\n", data);
                break;
            case 3:
                display();
                break;
            case 4:
                exit(0);
            default:
                printf("Invalid choice!\\n");
        }
    }
    return 0;
}`;

export const MENU_CODE = `#include <stdio.h>
#include <stdlib.h>
#define MAX 5

/* ============================================================
   Menu-driven program demonstrating ALL three queue types
   through a single switch-case controlled interface.
   ============================================================ */

int q[MAX];
int front = -1, rear = -1;

int isFull()  { return (front == (rear + 1) % MAX); }
int isEmpty() { return (front == -1); }

void enqueue(int v) {
    if (isFull()) { printf("Overflow!\\n"); return; }
    if (front == -1) front = 0;
    rear = (rear + 1) % MAX;
    q[rear] = v;
    printf("Enqueued %d\\n", v);
}

int dequeue() {
    if (isEmpty()) { printf("Underflow!\\n"); return -1; }
    int v = q[front];
    if (front == rear) front = rear = -1;
    else front = (front + 1) % MAX;
    return v;
}

void display() {
    if (isEmpty()) { printf("Queue empty\\n"); return; }
    printf("Queue: ");
    int i = front;
    while (1) {
        printf("%d ", q[i]);
        if (i == rear) break;
        i = (i + 1) % MAX;
    }
    printf("\\n");
}

int main() {
    int choice, value;
    printf("=== QUEUE OPERATIONS (Switch-Case) ===\\n");
    do {
        printf("\\n--------------------------------\\n");
        printf(" 1. Enqueue\\n");
        printf(" 2. Dequeue\\n");
        printf(" 3. Display\\n");
        printf(" 0. Exit\\n");
        printf("--------------------------------\\n");
        printf("Enter choice: ");
        scanf("%d", &choice);
        printf("%d\\n", choice);

        switch (choice) {
            case 1:
                printf("Value to insert: ");
                scanf("%d", &value);
                printf("%d\\n", value);
                enqueue(value);
                break;
            case 2:
                value = dequeue();
                if (value != -1)
                    printf("Removed %d\\n", value);
                break;
            case 3:
                display();
                break;
            case 0:
                printf("Exiting program...\\n");
                break;
            default:
                printf("Invalid choice, try again!\\n");
        }
    } while (choice != 0);
    return 0;
}`;

// ── Per-operation C algorithms (revealed on demand inside each visualizer) ──

export const LINEAR_ALGOS = {
  enqueue: {
    title: "enqueue(value)",
    code: `void enqueue(int value) {
    if (rear == MAX - 1) {          // Step 1: overflow check
        printf("Queue Overflow\\n");
        return;
    }
    if (front == -1)                // Step 2: first insertion
        front = 0;
    rear = rear + 1;                // Step 3: advance rear
    queue[rear] = value;            // Step 4: store the value
}`,
  },
  dequeue: {
    title: "dequeue()",
    code: `int dequeue() {
    if (front == -1 || front > rear) {   // Step 1: underflow check
        printf("Queue Underflow\\n");
        return -1;
    }
    int value = queue[front];            // Step 2: read the front
    front = front + 1;                   // Step 3: advance front
    if (front > rear)                    // Step 4: queue now empty?
        front = rear = -1;               //         reset pointers
    return value;
}`,
  },
  peek: {
    title: "peek()",
    code: `int peek() {
    if (front == -1 || front > rear) {
        printf("Queue is empty\\n");
        return -1;
    }
    return queue[front];   // read the front WITHOUT removing it
}`,
  },
  display: {
    title: "display()",
    code: `void display() {
    if (front == -1 || front > rear) {
        printf("Queue is empty\\n");
        return;
    }
    for (int i = front; i <= rear; i++)   // walk front -> rear
        printf("%d ", queue[i]);
}`,
  },
  isEmpty: {
    title: "isEmpty()",
    code: `int isEmpty() {
    // empty when front never moved, or crossed rear
    return (front == -1 || front > rear);
}`,
  },
  isFull: {
    title: "isFull()",
    code: `int isFull() {
    // full only when rear reaches the last index
    return (rear == MAX - 1);
}`,
  },
};

export const CIRCULAR_ALGOS = {
  enqueue: {
    title: "enqueue(value)",
    code: `void enqueue(int value) {
    if ((rear + 1) % MAX == front) {   // Step 1: is the ring full?
        printf("Queue Overflow\\n");
        return;
    }
    if (front == -1)                   // Step 2: first insertion
        front = 0;
    rear = (rear + 1) % MAX;           // Step 3: wrap rear with modulo
    queue[rear] = value;               // Step 4: store the value
}`,
  },
  dequeue: {
    title: "dequeue()",
    code: `int dequeue() {
    if (front == -1) {                 // Step 1: is the ring empty?
        printf("Queue Underflow\\n");
        return -1;
    }
    int value = queue[front];          // Step 2: read the front
    if (front == rear)                 // Step 3: was it the last one?
        front = rear = -1;             //         reset the ring
    else
        front = (front + 1) % MAX;     // Step 4: wrap front with modulo
    return value;
}`,
  },
  peek: {
    title: "peek()",
    code: `int peek() {
    if (front == -1) {
        printf("Queue is empty\\n");
        return -1;
    }
    return queue[front];   // read the front without removing it
}`,
  },
  display: {
    title: "display()",
    code: `void display() {
    if (front == -1) { printf("Queue is empty\\n"); return; }
    int i = front;
    while (1) {
        printf("%d ", queue[i]);
        if (i == rear) break;
        i = (i + 1) % MAX;   // wrap around while traversing
    }
}`,
  },
  isEmpty: {
    title: "isEmpty()",
    code: `int isEmpty() {
    return (front == -1);   // front resets to -1 when empty
}`,
  },
  isFull: {
    title: "isFull()",
    code: `int isFull() {
    // full when the next slot after rear is the front
    return ((rear + 1) % MAX == front);
}`,
  },
};

export const PRIORITY_ALGOS = {
  enqueue: {
    title: "enqueue(data, priority)",
    code: `void enqueue(int data, int priority) {
    if (size == MAX) {                    // Step 1: overflow check
        printf("Priority Queue Full\\n");
        return;
    }
    int i = size - 1;                     // Step 2: find sorted slot
    while (i >= 0 && queue[i].priority > priority) {
        queue[i + 1] = queue[i];          //         shift lower ones right
        i--;
    }
    queue[i + 1].data = data;             // Step 3: insert in order
    queue[i + 1].priority = priority;
    size++;
}`,
  },
  dequeue: {
    title: "dequeue()",
    code: `int dequeue() {
    if (size == 0) {                    // Step 1: underflow check
        printf("Priority Queue Empty\\n");
        return -1;
    }
    int data = queue[0].data;           // Step 2: highest priority at index 0
    for (int i = 0; i < size - 1; i++)  // Step 3: shift everyone left
        queue[i] = queue[i + 1];
    size--;
    return data;
}`,
  },
  peek: {
    title: "peek()",
    code: `int peek() {
    if (size == 0) { printf("Empty\\n"); return -1; }
    return queue[0].data;   // the most urgent element sits at index 0
}`,
  },
  display: {
    title: "display()",
    code: `void display() {
    if (size == 0) { printf("Empty\\n"); return; }
    for (int i = 0; i < size; i++)      // already in priority order
        printf("%d(p%d) ", queue[i].data, queue[i].priority);
}`,
  },
  isEmpty: {
    title: "isEmpty()",
    code: `int isEmpty() {
    return (size == 0);
}`,
  },
  isFull: {
    title: "isFull()",
    code: `int isFull() {
    return (size == MAX);
}`,
  },
};

// ── Exam-ready theory (all professional English) ──

export const CHAPTERS = [
  {
    n: "01",
    title: "Definition & the FIFO Principle",
    body: "A queue is a linear data structure that follows FIFO — First In, First Out. The element that enters first is the one that leaves first, like people waiting in a ticket line. Insertion and deletion happen at opposite ends, so the order of elements never changes.",
    points: [
      "Linear structure — elements stored in sequence",
      "FIFO rule — first inserted = first removed",
      "Two ends: rear for insert, front for delete",
      "Order of arrival is always preserved",
    ],
  },
  {
    n: "02",
    title: "FRONT and REAR Pointers",
    body: "Every queue is managed by two indices. REAR points to where the next insert will go and moves forward on enqueue. FRONT points to the next element to remove and moves forward on dequeue. When front is −1 (or has crossed rear), the queue is empty.",
    points: [
      "REAR → insertion end (enqueue)",
      "FRONT → deletion end (dequeue)",
      "Empty when front == −1 (or front > rear)",
      "Two ends make it different from a stack",
    ],
  },
  {
    n: "03",
    title: "Core Operations",
    body: "Five operations cover almost every exam and interview question. Know their names, what they do, and that on an array-based linear or circular queue each of them is O(1).",
    points: [
      "enqueue(x) — insert x at the rear",
      "dequeue() — remove and return the front element",
      "peek() / front() — read front without deleting",
      "isEmpty() / isFull() — guard against underflow / overflow",
    ],
  },
  {
    n: "04",
    title: "Overflow & Underflow",
    body: "These are the two classic error conditions. Overflow means you tried to insert into a full queue. Underflow means you tried to delete (or peek) from an empty queue. Always check isFull() before enqueue and isEmpty() before dequeue.",
    points: [
      "Overflow → enqueue on a full queue",
      "Underflow → dequeue / peek on an empty queue",
      "Check before every insert and delete",
      "Prevents invalid memory access in array queues",
    ],
  },
  {
    n: "05",
    title: "Array vs Linked List",
    body: "Queues can sit on a fixed array or a linked list. Arrays are simple and cache-friendly but have fixed size; linear arrays also waste freed front slots (fixed by circular queues). Linked lists grow dynamically and keep both head (front) and tail (rear) pointers so enqueue and dequeue stay O(1).",
    points: [
      "Array — simple, fixed capacity, fast access",
      "Linear array waste → solved by circular queue",
      "Linked list — dynamic size, extra pointer memory",
      "Both ends pointed → enqueue & dequeue stay O(1)",
    ],
  },
  {
    n: "06",
    title: "Why Queues Matter",
    body: "Use a queue wherever “first come, first served” is the rule. They show up in OS scheduling, printers, servers, buffers, graph algorithms, and messaging systems.",
    points: [
      "CPU / disk scheduling in operating systems",
      "Print spooling and web request handling",
      "Keyboard / I/O and stream buffering",
      "BFS on graphs and trees; async message queues",
    ],
  },
];

// Queue vs Stack — a very common short-answer exam question.
export const QUEUE_VS_STACK = [
  { a: "Order followed", q: "FIFO — First In, First Out", s: "LIFO — Last In, First Out" },
  { a: "Insertion end", q: "Rear only", s: "Top only" },
  { a: "Deletion end", q: "Front only", s: "Top only" },
  { a: "Pointers used", q: "front & rear (two ends)", s: "top (one end)" },
  { a: "Real-world model", q: "People standing in a line", s: "Stack of plates" },
  { a: "Main operations", q: "enqueue / dequeue / peek", s: "push / pop / peek" },
  { a: "Typical use", q: "Scheduling, BFS, buffering", s: "Recursion, undo, parsing" },
];

// The four standard types of queue — quick revision cards.
export const QUEUE_TYPES = [
  {
    name: "Linear Queue",
    desc: "Straight array with front and rear moving only forward. Easy to code, but slots freed by dequeue cannot be reused — rear can hit MAX−1 while the front is empty (false overflow).",
  },
  {
    name: "Circular Queue",
    desc: "Array treated as a ring. Pointers wrap with (index + 1) % MAX so every freed slot is reused. Full when (rear + 1) % MAX == front; empty when front == −1.",
  },
  {
    name: "Priority Queue",
    desc: "Each element has a priority. Service order follows priority, not arrival time — the most urgent item leaves first. Array insert is O(n); a heap makes ops O(log n).",
  },
  {
    name: "Double-Ended Queue (Deque)",
    desc: "Not in syllabus — extra topic. Insertion and deletion allowed at both front and rear. Can act as a FIFO queue or a LIFO stack depending on which ends you use.",
  },
];

// Short definitions students are expected to reproduce in exams.
export const EXAM_QA = [
  {
    q: "Define a queue.",
    a: "A linear data structure that follows FIFO. Insertion (enqueue) happens only at the rear; deletion (dequeue) happens only at the front. Arrival order is preserved.",
  },
  {
    q: "Difference between overflow and underflow?",
    a: "Overflow = enqueue when the queue is already full. Underflow = dequeue or peek when the queue is empty. Detect them with isFull() and isEmpty() before the operation.",
  },
  {
    q: "Why is a circular queue preferred over a linear queue?",
    a: "In a linear queue, dequeue leaves unused slots at the front and the queue can still report “full.” A circular queue wraps with modulo so those slots are reused and capacity is fully used.",
  },
  {
    q: "Time complexity of enqueue and dequeue?",
    a: "O(1) for array-based linear and circular queues. Sorted-array priority queue: enqueue O(n). Binary-heap priority queue: both O(log n).",
  },
  {
    q: "How does a priority queue choose the next element?",
    a: "By priority value, not by arrival time. The highest-priority element is dequeued first. Equal priorities are usually broken with FIFO.",
  },
  {
    q: "What is a deque?",
    a: "A double-ended queue that allows insertion and deletion at both ends. Using one pair of ends gives FIFO behaviour; using the same end for both gives LIFO (stack) behaviour.",
  },
];

// ── Double-Ended Queue (Deque) ──

export const DEQUE_CODE = `#include <stdio.h>
#include <stdlib.h>
#define MAX 5

int deque[MAX];
int front = -1, rear = -1;

// Full when the ring has wrapped completely around
int isFull() {
    return ((front == 0 && rear == MAX - 1) || (front == rear + 1));
}
int isEmpty() { return (front == -1); }

// Insert at the FRONT end
void insertFront(int value) {
    if (isFull()) { printf("Deque Overflow\\n"); return; }
    if (front == -1)            // first element
        front = rear = 0;
    else if (front == 0)        // wrap to the last index
        front = MAX - 1;
    else
        front = front - 1;
    deque[front] = value;
    printf("Inserted %d at front\\n", value);
}

// Insert at the REAR end
void insertRear(int value) {
    if (isFull()) { printf("Deque Overflow\\n"); return; }
    if (front == -1)            // first element
        front = rear = 0;
    else if (rear == MAX - 1)   // wrap to the first index
        rear = 0;
    else
        rear = rear + 1;
    deque[rear] = value;
    printf("Inserted %d at rear\\n", value);
}

// Delete from the FRONT end
int deleteFront() {
    if (isEmpty()) { printf("Deque Underflow\\n"); return -1; }
    int value = deque[front];
    if (front == rear)          // only one element left
        front = rear = -1;
    else if (front == MAX - 1)  // wrap around
        front = 0;
    else
        front = front + 1;
    return value;
}

// Delete from the REAR end
int deleteRear() {
    if (isEmpty()) { printf("Deque Underflow\\n"); return -1; }
    int value = deque[rear];
    if (front == rear)          // only one element left
        front = rear = -1;
    else if (rear == 0)         // wrap around
        rear = MAX - 1;
    else
        rear = rear - 1;
    return value;
}

// Traverse from front to rear
void display() {
    if (isEmpty()) { printf("Deque is empty\\n"); return; }
    int i = front;
    printf("Deque: ");
    while (1) {
        printf("%d ", deque[i]);
        if (i == rear) break;
        i = (i + 1) % MAX;
    }
    printf("\\n");
}

int main() {
    int choice, value;
    while (1) {
        printf("\\n1.InsertFront 2.InsertRear 3.DeleteFront 4.DeleteRear 5.Display 6.Exit\\n");
        printf("Enter your choice: ");
        scanf("%d", &choice);
        printf("%d\\n", choice);
        switch (choice) {
            case 1:
                printf("Enter value: ");
                scanf("%d", &value);
                printf("%d\\n", value);
                insertFront(value);
                break;
            case 2:
                printf("Enter value: ");
                scanf("%d", &value);
                printf("%d\\n", value);
                insertRear(value);
                break;
            case 3:
                value = deleteFront();
                if (value != -1) printf("Deleted %d from front\\n", value);
                break;
            case 4:
                value = deleteRear();
                if (value != -1) printf("Deleted %d from rear\\n", value);
                break;
            case 5:
                display();
                break;
            case 6:
                exit(0);
            default:
                printf("Invalid choice!\\n");
        }
    }
    return 0;
}`;

export const DEQUE_ALGOS = {
  insertFront: {
    title: "insertFront(value)",
    code: `void insertFront(int value) {
    if (isFull()) {                 // Step 1: overflow check
        printf("Deque Overflow\\n");
        return;
    }
    if (front == -1)                // Step 2: first element
        front = rear = 0;
    else if (front == 0)            // Step 3: wrap to last index
        front = MAX - 1;
    else
        front = front - 1;
    deque[front] = value;           // Step 4: store the value
}`,
  },
  insertRear: {
    title: "insertRear(value)",
    code: `void insertRear(int value) {
    if (isFull()) {                 // Step 1: overflow check
        printf("Deque Overflow\\n");
        return;
    }
    if (front == -1)                // Step 2: first element
        front = rear = 0;
    else if (rear == MAX - 1)       // Step 3: wrap to first index
        rear = 0;
    else
        rear = rear + 1;
    deque[rear] = value;            // Step 4: store the value
}`,
  },
  deleteFront: {
    title: "deleteFront()",
    code: `int deleteFront() {
    if (isEmpty()) {                // Step 1: underflow check
        printf("Deque Underflow\\n");
        return -1;
    }
    int value = deque[front];       // Step 2: read the front
    if (front == rear)              // Step 3: only one element
        front = rear = -1;
    else if (front == MAX - 1)      // Step 4: wrap around
        front = 0;
    else
        front = front + 1;
    return value;
}`,
  },
  deleteRear: {
    title: "deleteRear()",
    code: `int deleteRear() {
    if (isEmpty()) {                // Step 1: underflow check
        printf("Deque Underflow\\n");
        return -1;
    }
    int value = deque[rear];        // Step 2: read the rear
    if (front == rear)              // Step 3: only one element
        front = rear = -1;
    else if (rear == 0)             // Step 4: wrap around
        rear = MAX - 1;
    else
        rear = rear - 1;
    return value;
}`,
  },
  peekFront: {
    title: "peekFront()",
    code: `int peekFront() {
    if (isEmpty()) { printf("Empty\\n"); return -1; }
    return deque[front];   // read the front end, no removal
}`,
  },
  peekRear: {
    title: "peekRear()",
    code: `int peekRear() {
    if (isEmpty()) { printf("Empty\\n"); return -1; }
    return deque[rear];    // read the rear end, no removal
}`,
  },
  display: {
    title: "display()",
    code: `void display() {
    if (isEmpty()) { printf("Empty\\n"); return; }
    int i = front;
    while (1) {
        printf("%d ", deque[i]);
        if (i == rear) break;
        i = (i + 1) % MAX;   // wrap while traversing
    }
}`,
  },
  isEmpty: {
    title: "isEmpty()",
    code: `int isEmpty() {
    return (front == -1);
}`,
  },
  isFull: {
    title: "isFull()",
    code: `int isFull() {
    // full when the ring has wrapped all the way around
    return ((front == 0 && rear == MAX - 1) || (front == rear + 1));
}`,
  },
};

// ── Operation-wise algorithm STEPS (shown beside the function code) ──

export const LINEAR_STEPS = {
  enqueue: ["If rear == MAX-1, the queue is full → Overflow, stop.", "If the queue is empty (front == -1), set front = 0.", "Increment rear by one.", "Store the new value at queue[rear]."],
  dequeue: ["If front == -1 or front > rear → Underflow, stop.", "Read the value at queue[front].", "Increment front by one.", "If front > rear, reset front = rear = -1."],
  peek: ["If the queue is empty, report and stop.", "Return queue[front] without moving any pointer."],
  display: ["If the queue is empty, report and stop.", "Loop i from front to rear, printing queue[i]."],
  isEmpty: ["Return TRUE when front == -1 (or front > rear).", "Otherwise the queue holds elements → FALSE."],
  isFull: ["Return TRUE when rear == MAX-1.", "Otherwise space remains → FALSE."],
};

export const CIRCULAR_STEPS = {
  enqueue: ["If (rear+1) % MAX == front → Overflow, stop.", "If empty (front == -1), set front = 0.", "Move rear = (rear+1) % MAX to wrap around.", "Store the value at queue[rear]."],
  dequeue: ["If front == -1 → Underflow, stop.", "Read queue[front].", "If front == rear, reset both to -1 (last element).", "Else move front = (front+1) % MAX."],
  peek: ["If the ring is empty, report and stop.", "Return queue[front] without changing pointers."],
  display: ["If empty, report and stop.", "Start at i = front and print queue[i].", "If i == rear stop, else i = (i+1) % MAX and repeat."],
  isEmpty: ["Return TRUE when front == -1.", "Otherwise → FALSE."],
  isFull: ["Return TRUE when (rear+1) % MAX == front.", "Otherwise space remains → FALSE."],
};

export const PRIORITY_STEPS = {
  enqueue: ["If size == MAX → Overflow, stop.", "Scan from the end; shift every lower-priority element one step right.", "Insert the new element into the freed sorted slot.", "Increment size."],
  dequeue: ["If size == 0 → Underflow, stop.", "Take queue[0] — the highest-priority element.", "Shift all remaining elements one step left.", "Decrement size."],
  peek: ["If empty, report and stop.", "Return queue[0] — the most urgent element."],
  display: ["If empty, report and stop.", "Loop 0..size-1, printing each element (already in priority order)."],
  isEmpty: ["Return TRUE when size == 0.", "Otherwise → FALSE."],
  isFull: ["Return TRUE when size == MAX.", "Otherwise → FALSE."],
};

export const DEQUE_STEPS = {
  insertFront: ["If isFull() → Overflow, stop.", "If empty, set front = rear = 0.", "Else if front == 0 wrap front to MAX-1; otherwise front = front-1.", "Store the value at deque[front]."],
  insertRear: ["If isFull() → Overflow, stop.", "If empty, set front = rear = 0.", "Else if rear == MAX-1 wrap rear to 0; otherwise rear = rear+1.", "Store the value at deque[rear]."],
  deleteFront: ["If isEmpty() → Underflow, stop.", "Read deque[front].", "If front == rear, reset both to -1.", "Else if front == MAX-1 wrap to 0; otherwise front = front+1."],
  deleteRear: ["If isEmpty() → Underflow, stop.", "Read deque[rear].", "If front == rear, reset both to -1.", "Else if rear == 0 wrap to MAX-1; otherwise rear = rear-1."],
  peekFront: ["If empty, report and stop.", "Return deque[front] without removing it."],
  peekRear: ["If empty, report and stop.", "Return deque[rear] without removing it."],
  display: ["If empty, report and stop.", "Start at i = front; print, and if i == rear stop, else i = (i+1) % MAX."],
  isEmpty: ["Return TRUE when front == -1.", "Otherwise → FALSE."],
  isFull: ["Return TRUE when the ring wrapped: (front==0 && rear==MAX-1) or (front == rear+1)."],
};

