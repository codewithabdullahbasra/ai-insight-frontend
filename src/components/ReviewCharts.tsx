import { useMemo } from "react";
import { Review } from "@/lib/types";
import { Card } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const INTEREST_LEVELS = ["High", "Medium", "Low"] as const;

export const ReviewCharts = ({ reviews }: { reviews: Review[] }) => {
  const interestData = useMemo(() => {
    return INTEREST_LEVELS.map((level) => ({
      level,
      Urban: reviews.filter((r) => r.interestLevel === level && r.areaType === "urban").length,
      Rural: reviews.filter((r) => r.interestLevel === level && r.areaType === "rural").length,
    }));
  }, [reviews]);

  const cityData = useMemo(() => {
    const map = new Map<string, { city: string; reviews: number; avgRating: number; total: number }>();
    reviews.forEach((r) => {
      const existing = map.get(r.city) ?? { city: r.city, reviews: 0, avgRating: 0, total: 0 };
      existing.reviews += 1;
      existing.total += r.rating;
      existing.avgRating = +(existing.total / existing.reviews).toFixed(2);
      map.set(r.city, existing);
    });
    return Array.from(map.values());
  }, [reviews]);

  if (reviews.length === 0) {
    return (
      <Card className="p-10 text-center text-sm text-muted-foreground">
        Charts will appear once reviews are submitted.
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="p-5">
        <h3 className="text-sm font-semibold">Interest level by area</h3>
        <p className="text-xs text-muted-foreground">Urban vs rural review counts.</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={interestData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="level" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                  fontSize: "0.85rem",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
              <Bar dataKey="Urban" fill="hsl(var(--urban))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Rural" fill="hsl(var(--rural))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold">Reviews by city</h3>
        <p className="text-xs text-muted-foreground">Volume and average rating per city.</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            {cityData.length >= 3 ? (
              <RadarChart data={cityData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="city" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <PolarRadiusAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "0.85rem",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
                <Radar
                  name="Reviews"
                  dataKey="reviews"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.4}
                />
                <Radar
                  name="Avg rating"
                  dataKey="avgRating"
                  stroke="hsl(var(--accent-foreground))"
                  fill="hsl(var(--accent))"
                  fillOpacity={0.4}
                />
              </RadarChart>
            ) : (
              <BarChart data={cityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="city" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "0.85rem",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
                <Bar dataKey="reviews" name="Reviews" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgRating" name="Avg rating" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
        {cityData.length < 3 && (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Radar view unlocks once 3+ cities have reviews.
          </p>
        )}
      </Card>
    </div>
  );
};
