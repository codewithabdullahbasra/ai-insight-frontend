import { Link } from "react-router-dom";
import { Product } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, TrendingUp, GitCompare, Check } from "lucide-react";
import { useStore } from "@/store/useStore";
import { toast } from "sonner";

export const ProductCard = ({ product }: { product: Product }) => {
  const overall = Math.round((product.urbanScore + product.ruralScore) / 2);
const compareIds = useStore((s) => s.compareIds ?? []);
  const toggleCompare = useStore((s) => s.toggleCompare);
  const inCompare = compareIds.includes(product.id);

 const handleCompare = (e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();

  const wasInCompare = compareIds.includes(product.id);

  const result = toggleCompare(product.id);

  if (!result.ok) {
    toast.error(result.error ?? "Could not update compare");
    return;
  }

  toast.success(
    wasInCompare ? "Removed from compare" : "Added to compare"
  );
};

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="group h-full overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary" className="font-normal">
                {product.category}
              </Badge>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {product.city}
              </span>
            </div>
            <h3 className="mt-2 text-lg font-semibold leading-tight group-hover:text-primary">
              {product.name}
            </h3>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-2xl font-bold text-primary">{overall}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">AI Rank</span>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <ScoreBar label="Urban" value={product.urbanScore} tone="urban" />
          <ScoreBar label="Rural" value={product.ruralScore} tone="rural" />
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>{product.priceRange}</span>
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> {product.targetMarket}
          </span>
        </div>

        <Button
          type="button"
          variant={inCompare ? "secondary" : "outline"}
          size="sm"
          className="mt-4 w-full"
          onClick={handleCompare}
        >
          {inCompare ? (
            <>
              <Check className="h-3 w-3" /> In compare
            </>
          ) : (
            <>
              <GitCompare className="h-3 w-3" /> Add to compare
            </>
          )}
        </Button>
      </Card>
    </Link>
  );
};

const ScoreBar = ({ label, value, tone }: { label: string; value: number; tone: "urban" | "rural" }) => (
  <div>
    <div className="mb-1 flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={`h-full rounded-full ${tone === "urban" ? "bg-urban" : "bg-rural"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);
