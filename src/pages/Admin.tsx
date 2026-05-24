import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CATEGORIES, CITIES, AreaType, mapProduct } from "@/lib/types";
import { productsApi, adminApi } from "@/lib/api";
import { Sparkles, Trash2, Eye, EyeOff, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import type { Product } from "@/lib/types";

const Admin = () => {
  const qc = useQueryClient();

  const { data: statsData } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => adminApi.stats(),
  });

  const { data: productsData } = useQuery({
    queryKey: ["products"],
    queryFn: () => productsApi.list(),
  });

  const allProducts = (productsData?.products ?? []).map(mapProduct);

  // ─── AI Generator state ───────────────────────────────────────────────────
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [city, setCity] = useState<string>(CITIES[0]);
  const [areaType, setAreaType] = useState<AreaType>("urban");

  interface Draft {
    name: string;
    description: string;
    category: string;
    targetMarket: string;
    priceRange: string;
    city: string;
    areaType: string;
    urbanScore: number;
    ruralScore: number;
  }
  const [draft, setDraft] = useState<Draft | null>(null);

  const generateMutation = useMutation({
    mutationFn: () => productsApi.generate(category, city, areaType),
    onSuccess: (res) => {
      setDraft(res.draft);
      toast.success("AI generated a product idea");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const publishMutation = useMutation({
    mutationFn: () =>
      productsApi.create({
        name: draft!.name,
        description: draft!.description,
        category: draft!.category,
        targetMarket: draft!.targetMarket,
        priceRange: draft!.priceRange,
        city: draft!.city,
        areaType: draft!.areaType,
        urbanScore: draft!.urbanScore,
        ruralScore: draft!.ruralScore,
      }),
    onSuccess: () => {
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Product published");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const togglePublishMutation = useMutation({
    mutationFn: (id: string) => productsApi.togglePublish(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Product deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const resetMutation = useMutation({
    mutationFn: () => adminApi.resetDemo(),
    onSuccess: () => {
      qc.invalidateQueries();
      toast.success("Demo data reset to original seed");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Admin dashboard</h1>
            <p className="mt-1 text-muted-foreground">
              Generate product ideas with AI and manage your catalog.
            </p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                <RotateCcw className="mr-2 h-4 w-4" /> Reset demo data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will clear all products, reviews, and user accounts on the server, then
                  restore the original seeded data. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => resetMutation.mutate()}>Reset</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Stats */}
        {statsData && (
          <div className="mt-6 grid gap-4 sm:grid-cols-5">
            {(
              [
                ["Total users", statsData.totalUsers],
                ["Total products", statsData.totalProducts],
                ["Published", statsData.published],
                ["Unpublished", statsData.unpublished],
                ["Total reviews", statsData.totalReviews],
              ] as [string, number][]
            ).map(([label, value]) => (
              <Card key={label} className="p-4 text-center">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-bold">{value}</p>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          {/* Generator */}
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">AI product generator</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick a category and target market — AI proposes a product idea.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>City</Label>
                  <Select value={city} onValueChange={setCity}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Area type</Label>
                  <Select value={areaType} onValueChange={(v) => setAreaType(v as AreaType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urban">Urban</SelectItem>
                      <SelectItem value="rural">Rural</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => generateMutation.mutate()}
                disabled={generateMutation.isPending}
              >
                {generateMutation.isPending
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating…</>
                  : <><Sparkles className="mr-2 h-4 w-4" /> Generate idea</>}
              </Button>
            </div>

            {draft && (
              <div className="mt-6 rounded-lg border bg-secondary/40 p-4">
                <Badge>{draft.category}</Badge>
                <h3 className="mt-2 text-lg font-semibold">{draft.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{draft.description}</p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <Field label="Target market" value={draft.targetMarket} />
                  <Field label="Price range" value={draft.priceRange} />
                  <Field label="City" value={draft.city} />
                  <Field label="Area" value={draft.areaType} />
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    onClick={() => publishMutation.mutate()}
                    className="flex-1"
                    disabled={publishMutation.isPending}
                  >
                    {publishMutation.isPending ? "Publishing…" : "Publish"}
                  </Button>
                  <Button variant="outline" onClick={() => setDraft(null)}>Discard</Button>
                </div>
              </div>
            )}
          </Card>

          {/* Catalog */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold">All products ({allProducts.length})</h2>
            <div className="mt-4 space-y-3">
              {allProducts.map((p) => (
                <div key={p.id} className="rounded-lg border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary">{p.category}</Badge>
                        <span>{p.city} · <span className="capitalize">{p.areaType}</span></span>
                        {!p.published && <Badge variant="outline">Unpublished</Badge>}
                      </div>
                      <Link
                        to={`/product/${p.id}`}
                        className="mt-1 block truncate font-medium hover:text-primary"
                      >
                        {p.name}
                      </Link>
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {p.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => togglePublishMutation.mutate(p.id)}
                        title={p.published ? "Unpublish" : "Publish"}
                        disabled={togglePublishMutation.isPending}
                      >
                        {p.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(p.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <EditRow product={p} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className="font-medium capitalize">{value}</p>
  </div>
);

const EditRow = ({ product }: { product: Product }) => {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(product.name);
  const [desc, setDesc] = useState(product.description);

  const updateMutation = useMutation({
    mutationFn: () => productsApi.update(product.id, { name, description: desc }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      setEditing(false);
      toast.success("Updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="mt-2 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
      >
        Quick edit
      </button>
    );
  }
  return (
    <div className="mt-3 space-y-2">
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} />
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={() => updateMutation.mutate()}
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? "Saving…" : "Save"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
      </div>
    </div>
  );
};

export default Admin;
