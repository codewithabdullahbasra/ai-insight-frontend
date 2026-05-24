import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import { GitCompare, X, Star } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/store/useStore";
import { compareApi, productsApi, reviewsApi } from "@/lib/api";
import { mapProduct, mapReview } from "@/lib/types";

const Compare = () => {
  const { currentUser } = useStore();
  const navigate = useNavigate();
  const qc = useQueryClient();

  // Load compare list (server) or products (public)
  const { data: compareData, refetch: refetchCompare } = useQuery({
    queryKey: ["compare"],
    queryFn: () => compareApi.list(),
    enabled: !!currentUser,
  });

  const { data: allProductsData } = useQuery({
    queryKey: ["products"],
    queryFn: () => productsApi.list(),
  });

  const picked = useMemo(
    () => (compareData?.products ?? []).map(mapProduct),
    [compareData],
  );

  const allProducts = useMemo(
    () => (allProductsData?.products ?? []).map(mapProduct).filter((p) => p.published),
    [allProductsData],
  );

  const pickedIds = useMemo(() => picked.map((p) => p.id), [picked]);
  const available = allProducts.filter((p) => !pickedIds.includes(p.id));

  const addMutation = useMutation({
    mutationFn: (productId: string) => compareApi.add(productId),
    onSuccess: () => { refetchCompare(); },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => compareApi.remove(productId),
    onSuccess: () => { refetchCompare(); },
    onError: (err: Error) => toast.error(err.message),
  });

  const clearMutation = useMutation({
    mutationFn: () => compareApi.clear(),
    onSuccess: () => { refetchCompare(); },
  });

  const addProduct = (id: string) => {
    if (!currentUser) {
      toast.error("Sign in to use the compare feature.");
      navigate("/auth");
      return;
    }
    if (!id) return;
    if (picked.length >= 3) {
      toast.error("You can compare up to 3 products");
      return;
    }
    addMutation.mutate(id);
  };

  // Fetch reviews per picked product
  const reviewQueries = picked.map((p) => ({
    productId: p.id,
    // eslint-disable-next-line react-hooks/rules-of-hooks
    data: useQuery({
      queryKey: ["reviews", p.id],
      queryFn: () => reviewsApi.listForProduct(p.id),
    }).data,
  }));

  const reviewsForProduct = (productId: string) => {
    const rq = reviewQueries.find((q) => q.productId === productId);
    return (rq?.data?.reviews ?? []).map(mapReview);
  };

  const avgRating = (productId: string) => {
    const list = reviewsForProduct(productId);
    if (list.length === 0) return 0;
    return list.reduce((a, r) => a + r.rating, 0) / list.length;
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container py-10">
          <Card className="p-12 text-center">
            <GitCompare className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <h3 className="mt-4 text-lg font-semibold">Sign in to use compare</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The compare list is saved to your account.
            </p>
            <Button className="mt-4" asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container py-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
              <GitCompare className="h-7 w-7 text-primary" /> Compare Products
            </h1>
            <p className="mt-1 text-muted-foreground">
              Pick 2–3 products to see urban/rural scores, reviews and pricing side-by-side.
            </p>
          </div>
        </div>

        <Card className="mb-6 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium">Add product:</span>
            <div className="relative">
              <select
                value=""
                onChange={(e) => addProduct(e.target.value)}
                disabled={picked.length >= 3 || available.length === 0}
                className="flex h-10 w-[280px] rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">
                  {picked.length >= 3
                    ? "Maximum 3 products"
                    : available.length === 0
                    ? "No more products"
                    : "Select a product…"}
                </option>
                {available.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.city}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs text-muted-foreground">{picked.length}/3 selected</span>
            {picked.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clearMutation.mutate()}
                disabled={clearMutation.isPending}
              >
                Clear all
              </Button>
            )}
          </div>
        </Card>

        {picked.length < 2 ? (
          <Card className="p-12 text-center">
            <GitCompare className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <h3 className="mt-4 text-lg font-semibold">Select at least 2 products to compare</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Use the dropdown above to pick products from the catalog.
            </p>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[180px]">Attribute</TableHead>
                  {picked.map((p) => (
                    <TableHead key={p.id}>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${p.id}`}
                          className="font-semibold text-foreground hover:text-primary"
                        >
                          {p.name}
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeMutation.mutate(p.id)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Category</TableCell>
                  {picked.map((p) => (
                    <TableCell key={p.id}><Badge variant="secondary" className="font-normal">{p.category}</Badge></TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">City</TableCell>
                  {picked.map((p) => <TableCell key={p.id}>{p.city}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Area type</TableCell>
                  {picked.map((p) => <TableCell key={p.id} className="capitalize">{p.areaType}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Price range</TableCell>
                  {picked.map((p) => <TableCell key={p.id}>{p.priceRange}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Target market</TableCell>
                  {picked.map((p) => <TableCell key={p.id} className="text-sm">{p.targetMarket}</TableCell>)}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Urban score</TableCell>
                  {picked.map((p) => (
                    <TableCell key={p.id}><ScoreCell value={p.urbanScore} tone="urban" /></TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Rural score</TableCell>
                  {picked.map((p) => (
                    <TableCell key={p.id}><ScoreCell value={p.ruralScore} tone="rural" /></TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Overall AI rank</TableCell>
                  {picked.map((p) => (
                    <TableCell key={p.id}>
                      <span className="text-xl font-bold text-primary">
                        {Math.round((p.urbanScore + p.ruralScore) / 2)}
                      </span>
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground">Reviews</TableCell>
                  {picked.map((p) => {
                    const list = reviewsForProduct(p.id);
                    const avg = avgRating(p.id);
                    return (
                      <TableCell key={p.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{list.length}</span>
                          {list.length > 0 && (
                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Star className="h-3 w-3 fill-current text-primary" />
                              {avg.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium text-muted-foreground align-top">Description</TableCell>
                  {picked.map((p) => (
                    <TableCell key={p.id} className="text-sm text-muted-foreground">{p.description}</TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        )}
      </main>
    </div>
  );
};

const ScoreCell = ({ value, tone }: { value: number; tone: "urban" | "rural" }) => (
  <div className="flex items-center gap-2">
    <span className="w-8 font-semibold">{value}</span>
    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
      <div
        className={`h-full rounded-full ${tone === "urban" ? "bg-urban" : "bg-rural"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

export default Compare;
