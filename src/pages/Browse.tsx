import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, CITIES, mapProduct } from "@/lib/types";
import { productsApi } from "@/lib/api";
import { Search } from "lucide-react";

const Browse = () => {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState("all");
  const [area, setArea] = useState("all");
  const [sort, setSort] = useState("rank");

  const { data, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => productsApi.list(),
  });

  const allProducts = useMemo(
    () => (data?.products ?? []).map(mapProduct),
    [data],
  );

  const filtered = useMemo(() => {
    let list = allProducts.filter((p) => p.published);
    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term),
      );
    }
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (city !== "all") list = list.filter((p) => p.city === city);
    if (area !== "all") list = list.filter((p) => p.areaType === area);

    if (sort === "rank") {
      list = [...list].sort(
        (a, b) =>
          (b.urbanScore + b.ruralScore) / 2 - (a.urbanScore + a.ruralScore) / 2,
      );
    } else if (sort === "urban") {
      list = [...list].sort((a, b) => b.urbanScore - a.urbanScore);
    } else if (sort === "rural") {
      list = [...list].sort((a, b) => b.ruralScore - a.ruralScore);
    } else if (sort === "new") {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return list;
  }, [allProducts, q, category, city, area, sort]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Browse products</h1>
        <p className="mt-1 text-muted-foreground">
          Filter by category, city, and market type. Reviews drive the AI rank.
        </p>

        <div className="mt-6 grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-[1fr_auto_auto_auto_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products…"
              className="pl-9"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full md:w-44"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger className="w-full md:w-36"><SelectValue placeholder="City" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All cities</SelectItem>
              {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={area} onValueChange={setArea}>
            <SelectTrigger className="w-full md:w-32"><SelectValue placeholder="Area" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="urban">Urban</SelectItem>
              <SelectItem value="rural">Rural</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full md:w-40"><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="rank">Top AI rank</SelectItem>
              <SelectItem value="urban">Highest urban</SelectItem>
              <SelectItem value="rural">Highest rural</SelectItem>
              <SelectItem value="new">Newest</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          {isLoading ? "Loading…" : `${filtered.length} product${filtered.length === 1 ? "" : "s"}`}
        </p>

        {!isLoading && filtered.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
            No products match your filters.
          </p>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Browse;
