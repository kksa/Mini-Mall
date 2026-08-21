import Badge from "@/components/ui/Badge";

const statusMap: Record<
  string,
  { text: string; variant: "default" | "success" | "warning" | "danger" | "info" }
> = {
  PENDING: { text: "待支付", variant: "warning" },
  PAID: { text: "已支付", variant: "success" },
  SHIPPED: { text: "已发货", variant: "info" },
  DELIVERED: { text: "已完成", variant: "success" },
  CANCELLED: { text: "已取消", variant: "danger" },
};

export default function OrderStatusBadge({ status }: { status: string }) {
  const mapped = statusMap[status] ?? {
    text: status,
    variant: "default" as const,
  };
  return <Badge variant={mapped.variant}>{mapped.text}</Badge>;
}
