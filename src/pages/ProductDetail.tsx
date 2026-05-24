import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { ReviewCharts } from "@/components/ReviewCharts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/store/useStore";
import { CITIES, AreaType, InterestLevel, mapProduct, mapReview } from "@/lib/types";
import { productsApi, reviewsApi, compareApi } from "@/lib/api";
import { ArrowLeft, MapPin, Star, Building2, Trees, GitCompare, Check } from "lucide-react";
import { toast } from "sonner";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useStore();
  const qc = useQueryClient();

  // ─── Product ──────────────────────────────────────────────────────────────
  const { data: productData, isLoading: productLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productsApi.getOne(id!),
    enabled: !!id,
  });
  const product = productData ? mapProduct(productData.product) : null;

  // ─── Reviews ──────────────────────────────────────────────────────────────
  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => reviewsApi.listForProduct(id!),
    enabled: !!id,
  });
  const reviews = useMemo(
    () => (reviewsData?.reviews ?? []).map(mapReview),
    [reviewsData],
  );
  const avgRating = reviews.length
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : "—";

  // ─── Compare list (server-side for authenticated users) ───────────────────
  const { data: compareData, refetch: refetchCompare } = useQuery({
    queryKey: ["compare"],
    queryFn: () => compareApi.list(),
    enabled: !!currentUser,
  });
  const compareIds = useMemo(
    () => (compareData?.products ?? []).map((p) => p._id),
    [compareData],
  );
  const inCompare = id ? compareIds.includes(id) : false;

  const compareMutation = useMutation({
    mutationFn: () =>
      inCompare ? compareApi.remove(id!) : compareApi.add(id!),
    onSuccess: () => {
      refetchCompare();
      toast.success(inCompare ? "Removed from compare" : "Added to compare");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCompare = () => {
    if (!currentUser) {
      toast.error("Sign in to use the compare feature.");
      navigate("/auth");
      return;
    }
    compareMutation.mutate();
  };

  // ─── Review form ──────────────────────────────────────────────────────────
  const [rating, setRating] = useState(4);
  const [interest, setInterest] = useState<InterestLevel>("High");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [areaType, setAreaType] = useState<AreaType>("urban");
  const [comment, setComment] = useState("");

  const reviewMutation = useMutation({
    mutationFn: () =>
      reviewsApi.create(id!, {
        rating,
        interestLevel: interest,
        city,
        areaType,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      setComment("");
      qc.invalidateQueries({ queryKey: ["reviews", id] });
      qc.invalidateQueries({ queryKey: ["product", id] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Review submitted — AI re-ranked the product.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Please sign in as an investor to leave a review.");
      navigate("/auth");
      return;
    }
    if (currentUser.role !== "investor") {
      toast.error("Only investor accounts can leave reviews.");
      return;
    }
    if (!comment.trim()) {
      toast.error("Add a short comment.");
      return;
    }
    reviewMutation.mutate();
  };

  if (productLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Product not found.</p>
          <Button className="mt-4" onClick={() => navigate("/browse")}>Back to browse</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <Link to="/browse" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to browse
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary">{product.category}</Badge>
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {product.city}</span>
              <Badge variant="outline" className="capitalize">{product.areaType}</Badge>
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{product.name}</h1>
            <p className="mt-3 text-lg text-muted-foreground">{product.description}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant={inCompare ? "secondary" : "outline"}
                size="sm"
                onClick={handleCompare}
                disabled={compareMutation.isPending}
              >
                {inCompare ? (
                  <><Check className="h-4 w-4" /> In compare</>
                ) : (
                  <><GitCompare className="h-4 w-4" /> Add to compare</>
                )}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/compare">Go to compare →</Link>
              </Button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Info label="Target market" value={product.targetMarket} />
              <Info label="Price range" value={product.priceRange} />
              <Info label="Avg rating" value={`${avgRating} ★ (${reviews.length})`} />
            </div>

            {/* Scores */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <ScoreCard title="Urban score" value={product.urbanScore} tone="urban" icon={<Building2 className="h-4 w-4" />} />
              <ScoreCard title="Rural score" value={product.ruralScore} tone="rural" icon={<Trees className="h-4 w-4" />} />
            </div>

            {/* Charts */}
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Review analytics</h2>
              <div className="mt-4">
                <ReviewCharts reviews={reviews} />
              </div>
            </div>

            {/* Reviews */}
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Investor reviews</h2>
              {reviews.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed py-10 text-center text-muted-foreground">
                  No reviews yet — be the first.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {reviews.map((r) => (
                    <Card key={r.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{r.investorName}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.city} · <span className="capitalize">{r.areaType}</span> ·{" "}
                            {new Date(r.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge
                            className={
                              r.interestLevel === "High"
                                ? "bg-accent text-accent-foreground"
                                : r.interestLevel === "Medium"
                                ? "bg-secondary text-secondary-foreground"
                                : "bg-muted text-muted-foreground"
                            }
                          >
                            {r.interestLevel}
                          </Badge>
                          <span className="flex items-center gap-1 text-sm font-semibold">
                            <Star className="h-4 w-4 fill-current text-primary" /> {r.rating}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 text-sm">{r.comment}</p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Review form */}
          <Card className="h-fit p-6">
            <h3 className="text-lg font-semibold">Leave a review</h3>
            <p className="text-sm text-muted-foreground">Investors only. Updates the AI rank.</p>
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div>
                <Label>Rating: {rating}</Label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(parseInt(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>
              <div>
                <Label>Interest level</Label>
                <Select value={interest} onValueChange={(v) => setInterest(v as InterestLevel)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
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
                  <Label>Area</Label>
                  <Select value={areaType} onValueChange={(v) => setAreaType(v as AreaType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urban">Urban</SelectItem>
                      <SelectItem value="rural">Rural</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="comment">Comment</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What's your investment thesis?"
                  rows={4}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={reviewMutation.isPending}
              >
                {reviewMutation.isPending ? "Submitting…" : "Submit review"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

const Info = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border bg-card p-3">
    <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className="mt-1 text-sm font-medium">{value}</p>
  </div>
);

const ScoreCard = ({
  title, value, tone, icon,
}: {
  title: string; value: number; tone: "urban" | "rural"; icon: React.ReactNode;
}) => (
  <Card className="p-5">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon} {title}
      </div>
      <span className={`text-3xl font-bold ${tone === "urban" ? "text-urban" : "text-rural"}`}>
        {value}
      </span>
    </div>
    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={`h-full ${tone === "urban" ? "bg-urban" : "bg-rural"}`}
        style={{ width: `${value}%` }}
      />
    </div>
    <p className="mt-2 text-xs text-muted-foreground">AI-estimated investor interest (0–100).</p>
  </Card>
);

export default ProductDetail;
