import Card from "@/components/ui/Card";

interface Stat {
  label: string;
  value: number;
  total?: number;
  icon: React.ReactNode;
}

interface StatsGridProps {
  stats: Stat[];
}

export default function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {stat.value}
                {stat.total !== undefined && (
                  <span className="text-base font-normal text-gray-400">
                    {" "}
                    / {stat.total}
                  </span>
                )}
              </p>
            </div>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              {stat.icon}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
