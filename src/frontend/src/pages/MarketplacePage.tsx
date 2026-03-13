import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { GarmentItem, OutfitDesign } from "../backend.d";
import OutfitFigure from "../components/OutfitFigure";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCheckoutSession, useMarketplaceDesigns } from "../hooks/useQueries";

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

function DesignCard({
  design,
  onBuy,
  isBuying,
}: {
  design: OutfitDesign;
  onBuy: (design: OutfitDesign) => void;
  isBuying: boolean;
}) {
  const colors = getDesignColors(design.pieces);
  const topPiece = design.pieces.find((p) => p.itemType === "top");
  const bottomPiece = design.pieces.find((p) => p.itemType === "bottom");
  const shoesPiece = design.pieces.find((p) => p.itemType === "shoes");
  const accPiece = design.pieces.find((p) => p.itemType === "accessory");
  const priceUSD = design.priceInCents
    ? (Number(design.priceInCents) / 100).toFixed(2)
    : null;

  return (
    <motion.div
      className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col group hover:border-primary/40 transition-colors"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Link to="/design/$designId" params={{ designId: design.id.toString() }}>
        <div className="relative bg-muted/20 flex items-center justify-center py-10">
          <div className="flex h-1">
            {design.pieces.map((p) => (
              <div
                key={p.itemType}
                className="w-8"
                style={{ backgroundColor: p.colorHex }}
              />
            ))}
          </div>
          <OutfitFigure
            colors={colors}
            topStyle={topPiece?.style}
            bottomStyle={bottomPiece?.style}
            shoesStyle={shoesPiece?.style}
            accessoryStyle={accPiece?.style}
            size="md"
          />
        </div>
      </Link>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to="/design/$designId"
            params={{ designId: design.id.toString() }}
            className="hover:text-primary transition-colors"
          >
            <h3 className="font-display font-semibold text-base leading-tight">
              {design.name}
            </h3>
          </Link>
          {priceUSD && (
            <Badge className="bg-primary/10 text-primary border-primary/20 font-body text-sm font-bold flex-shrink-0">
              ${priceUSD}
            </Badge>
          )}
        </div>
        {design.description && (
          <p className="text-muted-foreground text-xs font-body line-clamp-2">
            {design.description}
          </p>
        )}
        <Button
          className="w-full mt-auto bg-primary text-primary-foreground hover:bg-primary/90 font-body"
          size="sm"
          data-ocid="marketplace.buy.primary_button"
          onClick={() => onBuy(design)}
          disabled={isBuying}
        >
          <ShoppingBag className="w-4 h-4 mr-2" />
          {isBuying ? "Redirigiendo..." : "Comprar"}
        </Button>
      </div>
    </motion.div>
  );
}

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"];

export default function MarketplacePage() {
  const { data: designs, isLoading } = useMarketplaceDesigns();
  const checkout = useCheckoutSession();
  const { identity, loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;

  const handleBuy = async (design: OutfitDesign) => {
    if (!isLoggedIn) {
      login();
      return;
    }
    if (!design.priceInCents) return;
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

  return (
    <div className="container py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <h1 className="font-display text-4xl font-bold mb-2">Mercado</h1>
        <p className="text-muted-foreground font-body">
          Diseños exclusivos creados por nuestra comunidad — listos para
          inspirarte.
        </p>
      </motion.div>

      {isLoading && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          data-ocid="marketplace.loading_state"
        >
          {SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="h-72 rounded-2xl" />
          ))}
        </div>
      )}

      {!isLoading && (!designs || designs.length === 0) && (
        <div
          className="flex flex-col items-center justify-center py-24 text-center"
          data-ocid="marketplace.empty_state"
        >
          <ShoppingBag className="w-12 h-12 text-muted-foreground/40 mb-4" />
          <p className="font-display text-xl mb-2">
            No hay diseños en venta aún
          </p>
          <p className="text-muted-foreground font-body text-sm">
            Sé el primero en poner un precio a tu diseño.
          </p>
          <Link to="/build" className="mt-6">
            <Button
              variant="outline"
              data-ocid="marketplace.create.secondary_button"
            >
              Crear diseño
            </Button>
          </Link>
        </div>
      )}

      {!isLoading && designs && designs.length > 0 && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {designs.map((design, i) => (
            <motion.div
              key={design.id.toString()}
              data-ocid={`marketplace.item.${i + 1}`}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <DesignCard
                design={design}
                onBuy={handleBuy}
                isBuying={checkout.isPending}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
