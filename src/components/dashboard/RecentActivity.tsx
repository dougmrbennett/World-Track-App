import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

interface ActivityItem {
  id: string;
  type: "visit" | "place";
  label: string;
  sublabel?: string;
  category?: string;
  createdAt: string;
}

interface RecentActivityProps {
  items: ActivityItem[];
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecentActivity({ items }: RecentActivityProps) {
  if (items.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Recent Activity
        </h3>
        <p className="text-sm text-gray-400">
          No activity yet. Start by adding a visit!
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        Recent Activity
      </h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div
                className={`h-2 w-2 rounded-full ${
                  item.type === "visit" ? "bg-blue-500" : "bg-green-500"
                }`}
              />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {item.label}
                </p>
                {item.sublabel && (
                  <p className="text-xs text-gray-500">{item.sublabel}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {item.category && (
                <Badge>
                  {item.category}
                </Badge>
              )}
              <span className="text-xs text-gray-400">
                {formatDate(item.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
