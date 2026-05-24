import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Trash2 } from "lucide-react";
import { useStore } from "@/store/useStore";
import { reviewsApi } from "@/lib/api";
import { mapReview } from "@/lib/types";
import { toast } from "sonner";

const MyReviews = () => {
  const { currentUser } = useStore();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: () => reviewsApi.mine(),
    enabled: !!currentUser,
  });

  const mine = useMemo(() => (data?.reviews ?? []).map(mapReview), [data]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reviewsApi.delete(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["reviews", "mine"] });
      qc.invalidateQueries({ queryKey: ["reviews"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Review deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <h1 className="text-3xl font-semibold tracking-tight">My reviews</h1>
        <p className="mt-1 text-muted-foreground">
          All reviews you've submitted, with the products they belong to.
        </p>

        {isLoading ? (
          <p className="mt-8 text-muted-foreground">Loading…</p>
        ) : mine.length === 0 ? (
          <Card className="mt-8 p-10 text-center">
            <p className="text-muted-foreground">You haven't reviewed any products yet.</p>
            <Button className="mt-4" asChild>
              <Link to="/browse">Browse products</Link>
            </Button>
          </Card>
        ) : (
          <div className="mt-6 space-y-3">
            {mine.map((r) => (
              <Card key={r.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/product/${r.productId}`}
                      className="font-medium hover:text-primary"
                    >
                      {r.productName ?? "Product"}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {r.city} · <span className="capitalize">{r.areaType}</span> ·{" "}
                      {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge>{r.interestLevel}</Badge>
                    <span className="flex items-center gap-1 font-semibold">
                      <Star className="h-4 w-4 fill-current text-primary" /> {r.rating}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(r.id)}
                      disabled={deleteMutation.isPending}
                      title="Delete review"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                <p className="mt-2 text-sm">{r.comment}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReviews;
