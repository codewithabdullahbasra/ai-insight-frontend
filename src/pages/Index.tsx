import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CITIES, mapProduct } from "@/lib/types";
import { productsApi } from "@/lib/api";
import { Sparkles, Building2, Trees } from "lucide-react";
import { useStore } from "@/store/useStore";

const Home = () => {
  const [city, setCity] = useState<string>("all");
  const [area, setArea] = useState<string>("all");
  const {currentUser} = useStore();

  const { data } = useQuery({
    queryKey: ["products"],
    queryFn: () => productsApi.list(),
  });

  const products = useMemo(
    () => (data?.products ?? []).map(mapProduct),
    [data],
  );

  const filtered = useMemo(() => {
    return products
      .filter((p) => p.published)
      .filter((p) => (city === "all" ? true : p.city === city))
      .filter((p) => (area === "all" ? true : p.areaType === area))
      .sort(
        (a, b) =>
          (b.urbanScore + b.ruralScore) / 2 - (a.urbanScore + a.ruralScore) / 2,
      )
      .slice(0, 6);
  }, [products, city, area]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{ background: "var(--gradient-hero)" }}
          aria-hidden
        />
        <div className="container relative py-20 md:py-28">
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="mr-1 h-3 w-3" /> AI-powered investor research
          </Badge>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Discover product ideas that match{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              urban & rural markets
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            InvestLens generates product ideas with AI, collects investor reviews, and ranks each
            product separately for urban and rural audiences — so you back the right opportunity in
            the right market.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link to="/browse">Browse products</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              {currentUser ? <Link to="/logout">Logout</Link> : <Link to="/auth">Submit your product</Link>}
            </Button>
          </div>

          <div className="mt-10 grid max-w-2xl grid-cols-3 gap-4 text-sm">
            <Stat label="Products" value={products.length} icon={<Sparkles className="h-4 w-4" />} />
            <Stat
              label="Urban-leaning"
              value={products.filter((p) => p.urbanScore > p.ruralScore).length}
              icon={<Building2 className="h-4 w-4" />}
            />
            <Stat
              label="Rural-leaning"
              value={products.filter((p) => p.ruralScore >= p.urbanScore).length}
              icon={<Trees className="h-4 w-4" />}
            />
          </div>
        </div>
      </section>

      {/* Top ranked */}
      <section className="container py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Top-ranked products</h2>
            <p className="text-sm text-muted-foreground">Filtered by city and area type.</p>
          </div>
          <div className="flex gap-2">
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All cities</SelectItem>
                {CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={area} onValueChange={setArea}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All areas</SelectItem>
                <SelectItem value="urban">Urban</SelectItem>
                <SelectItem value="rural">Rural</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
            No products match the current filters.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const Stat = ({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) => (
  <div className="rounded-lg border bg-card p-4">
    <div className="flex items-center gap-2 text-muted-foreground">
      {icon}
      <span className="text-xs">{label}</span>
    </div>
    <p className="mt-1 text-2xl font-bold">{value}</p>
  </div>
);

export default Home;
