import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  Calendar,
  ChevronLeft,
  Globe,
  Lock,
  Pencil,
  ShoppingBag,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { GarmentItem } from "../backend.d";
import OutfitFigure from "../components/OutfitFigure";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCheckoutSession, useDesignById } from "../hooks/useQueries";

function getDesignColors(pieces: GarmentItem[]) {
  const get = (type: string, fallback: string) =>
    pieces.find((p) => p.itemType === type)?.colorHex ?? fallback;
  return {
    top: get("top", "#444"),
    bottom: get("bottom", "#333"),
    shoes: get("shoes", "#222"),
    accessory: get("accessory", "#555"),
  };
}

const GARMENT_LABELS: Record<string, string> = {
  top: "Parte Superior",
  bottom: "Parte Inferior",
  shoes: "Calzado",
  accessory: "Accesorio",
};

export default function DesignDetailPage() {
  const { designId } = useParams({ from: "/design/$designId" });
  const navigate = useNavigate();
  const { identity, loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;

  const { data: design, isLoading, isError } = useDesignById(BigInt(designId));
  const checkout = useCheckoutSession();

  const handleBuy = async () => {
    if (!isLoggedIn) {
      login();
      return;
    }
    if (!design?.priceInCents) return;
    try {
      const successUrl = `${window.location.origin}/purchase-success?session_id={CHECKOUT_SESSION_ID}&designId=${design.id}`;
      const cancelUrl = window.location.href;
      const url = await checkout.mutateAsync({
        items: [
          {
            productName: design.name,
            currency: "usd",
            quantity: BigInt(1),
            priceInCents: design.priceInCents,
            productDescription: design.description || design.name,
          },
        ],
        successUrl,
        cancelUrl,
      });
      window.location.href = url;
    } catch {
      toast.error("Error al iniciar el pago. Intenta de nuevo.");
    }
  };

  if (isLoading) {
    return (
      <div className="container py-12" data-ocid="detail.loading_state">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-96 rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !design) {
    return (
      <div
        className="container py-20 text-center"
        data-ocid="detail.error_state"
      >
        <p className="font-display text-2xl mb-3">Diseño no encontrado</p>
        <p className="text-muted-foreground font-body mb-6">
          Este diseño no existe o fue eliminado.
        </p>
        <Button
          variant="outline"
          data-ocid="detail.back.button"
          onClick={() => navigate({ to: "/" })}
        >
          Volver a la galería
        </Button>
      </div>
    );
  }

  const colors = getDesignColors(design.pieces);
  const topPiece = design.pieces.find((p) => p.itemType === "top");
  const bottomPiece = design.pieces.find((p) => p.itemType === "bottom");
  const shoesPiece = design.pieces.find((p) => p.itemType === "shoes");
  const accPiece = design.pieces.find((p) => p.itemType === "accessory");

  const createdDate = new Date(
    Number(design.createdAt / BigInt(1_000_000)),
  ).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isOwner =
    isLoggedIn &&
    identity?.getPrincipal().toString() === design.author.toString();

  const priceUSD = design.priceInCents
    ? (Number(design.priceInCents) / 100).toFixed(2)
    : null;

  const canBuy = !!priceUSD && isLoggedIn && !isOwner;

  return (
    <div className="container py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/" data-ocid="detail.back.link">
          <Button
            variant="ghost"
            size="sm"
            className="font-body text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Galería
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          data-ocid="detail.figure.panel"
        >
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex h-1.5">
              {design.pieces.map((p) => (
                <div
                  key={p.itemType}
                  className="flex-1"
                  style={{ backgroundColor: p.colorHex }}
                />
              ))}
            </div>
            <div className="flex items-center justify-center py-16 bg-muted/20">
              <OutfitFigure
                colors={colors}
                topStyle={topPiece?.style}
                bottomStyle={bottomPiece?.style}
                shoesStyle={shoesPiece?.style}
                accessoryStyle={accPiece?.style}
                size="lg"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-6"
          data-ocid="detail.info.panel"
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <h1 className="font-display text-3xl font-bold leading-tight">
                {design.name}
              </h1>
              <div className="flex flex-col items-end gap-2 flex-shrink-0 mt-1">
                <Badge
                  variant={design.isPublic ? "secondary" : "outline"}
                  className="font-body"
                >
                  {design.isPublic ? (
                    <>
                      <Globe className="w-3 h-3 mr-1" />
                      Público
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 mr-1" />
                      Privado
                    </>
                  )}
                </Badge>
                {priceUSD && !isOwner && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-body text-sm font-bold">
                    ${priceUSD} USD
                  </Badge>
                )}
              </div>
            </div>
            {design.description && (
              <p className="text-muted-foreground font-body leading-relaxed">
                {design.description}
              </p>
            )}
            <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground font-body">
              <Calendar className="w-3.5 h-3.5" />
              <span>{createdDate}</span>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Prendas del outfit
            </h3>
            {design.pieces.map((piece) => (
              <div
                key={piece.itemType}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg border border-border flex-shrink-0"
                    style={{ backgroundColor: piece.colorHex }}
                  />
                  <div>
                    <p className="font-body text-sm font-medium">
                      {piece.style}
                    </p>
                    <p className="font-body text-xs text-muted-foreground">
                      {GARMENT_LABELS[piece.itemType] ?? piece.itemType}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground font-body font-mono">
                  {piece.colorHex}
                </span>
              </div>
            ))}
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-body mb-2">
              Paleta de colores
            </p>
            <div className="flex gap-2">
              {design.pieces.map((piece) => (
                <div
                  key={piece.itemType}
                  className="flex-1 h-10 rounded-lg border border-border"
                  style={{ backgroundColor: piece.colorHex }}
                  title={`${GARMENT_LABELS[piece.itemType]}: ${piece.colorHex}`}
                />
              ))}
            </div>
          </div>

          {canBuy && (
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-body"
              size="lg"
              data-ocid="detail.buy.primary_button"
              onClick={handleBuy}
              disabled={checkout.isPending}
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              {checkout.isPending
                ? "Redirigiendo..."
                : `Comprar diseño — $${priceUSD} USD`}
            </Button>
          )}

          {priceUSD && !isLoggedIn && (
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-body"
              size="lg"
              data-ocid="detail.login_to_buy.primary_button"
              onClick={() => login()}
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              Iniciar sesión para comprar — ${priceUSD} USD
            </Button>
          )}

          {isOwner && (
            <Link
              to="/build/$designId"
              params={{ designId: design.id.toString() }}
            >
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                data-ocid="detail.edit.primary_button"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Editar diseño
              </Button>
            </Link>
          )}
        </motion.div>
      </div>
    </div>
  );
}
