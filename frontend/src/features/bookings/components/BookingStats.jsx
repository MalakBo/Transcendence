import { ArrowDownLeft, ArrowUpRight, ClipboardList } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ label, count, Icon, loading }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardDescription>{label}</CardDescription>
          <Icon className="size-5 text-primary" />
        </div>
        <CardTitle className="text-3xl">
          {loading ? <Skeleton className="h-9 w-12" /> : count}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export default function BookingStats({ total, incoming, outgoing, loading }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard label="Total bookings" count={total} Icon={ClipboardList} loading={loading} />
      <StatCard label="Incoming" count={incoming} Icon={ArrowDownLeft} loading={loading} />
      <StatCard label="Outgoing" count={outgoing} Icon={ArrowUpRight} loading={loading} />
    </div>
  );
}
