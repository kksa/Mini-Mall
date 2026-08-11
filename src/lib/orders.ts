type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";
type Actor = "user" | "admin";

interface Transition {
  from: OrderStatus;
  to: OrderStatus;
  allowedBy: Actor[];
  restoreStock?: boolean;
}

const TRANSITIONS: Transition[] = [
  { from: "PENDING", to: "PAID", allowedBy: ["user"] },
  { from: "PENDING", to: "CANCELLED", allowedBy: ["user", "admin"], restoreStock: true },
  { from: "PAID", to: "SHIPPED", allowedBy: ["admin"] },
  { from: "PAID", to: "CANCELLED", allowedBy: ["admin"], restoreStock: true },
  { from: "SHIPPED", to: "DELIVERED", allowedBy: ["admin"] },
];

const TERMINAL: OrderStatus[] = ["DELIVERED", "CANCELLED"];

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  actor: Actor
): { allowed: boolean; restoreStock?: boolean } {
  const transition = TRANSITIONS.find((t) => t.from === from && t.to === to);
  if (!transition) return { allowed: false };
  if (!transition.allowedBy.includes(actor)) return { allowed: false };
  return { allowed: true, restoreStock: transition.restoreStock };
}

export function isTerminal(status: OrderStatus): boolean {
  return TERMINAL.includes(status);
}

export function generateOrderNo(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(100000 + Math.random() * 900000).toString();
  return date + random;
}

export function generateTransactionNo(): string {
  return "txn_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
