import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { GarmentItem, OutfitDesign } from "../backend.d";
import OutfitFigure from "../components/OutfitFigure";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { usePublicFeed } from "../hooks/useQueries";

const SEED_DESIGNS: OutfitDesign[] = [
  {
    id: BigInt(1),
    name: "Street Luxe",
    description: "Mezcla urbana con toque elegante para el día a día.",
    isPublic: true,
    createdAt: BigInt(Date.now()),
    author: { _isPrincipal: true } as any,
    pieces: [
      { itemType: "top", style: "Hoodie", colorHex: "#2C2C2C" },
      { itemType: "bottom", style: "Jeans", colorHex: "#1B3A6B" },
      { itemType: "shoes", style: "Sneakers", colorHex: "#F5F0E8" },
      { itemType: "accessory", style: "Hat", colorHex: "#2C2C2C" },
    ],
  },
  {
    id: BigInt(2),
    name: "Boho Sunset",
    description: "Paleta cálida inspirada en atardeceres mediterráneos.",
    isPublic: true,
    createdAt: BigInt(Date.now()),
    author: { _isPrincipal: true } as any,
    pieces: [
      { itemType: "top", style: "Shirt", colorHex: "#D97706" },
      { itemType: "bottom", style: "Skirt", colorHex: "#92400E" },
      { itemType: "shoes", style: "Sandals", colorHex: "#78350F" },
      { itemType: "accessory", style: "Bag", colorHex: "#B45309" },
    ],
  },
  {
    id: BigInt(3),
    name: "Monochrome Edit",
    description: "Todo en negro. Perfecto para cualquier ocasión.",
    isPublic: true,
    createdAt: BigInt(Date.now()),
    author: { _isPrincipal: true } as any,
    pieces: [
      { itemType: "top", style: "Jacket", colorHex: "#1A1A1A" },
      { itemType: "bottom", style: "Pants", colorHex: "#141414" },
      { itemType: "shoes", style: "Boots", colorHex: "#0F0F0F" },
      { itemType: "accessory", style: "Scarf", colorHex: "#3D3D3D" },
    ],
  },
  {
    id: BigInt(4),
    name: "Pastel Dream",
    description: "Colores suaves y románticos para un look primaveral.",
    isPublic: true,
    createdAt: BigInt(Date.now()),
    author: { _isPrincipal: true } as any,
    pieces: [
      { itemType: "top", style: "T-Shirt", colorHex: "#FCE7F3" },
      { itemType: "bottom", style: "Shorts", colorHex: "#EDE9FE" },
      { itemType: "shoes", style: "Sneakers", colorHex: "#FFFFFF" },
      { itemType: "accessory", style: "Glasses", colorHex: "#A78BFA" },
    ],
  },
  {
    id: BigInt(5),
    name: "Forest Power",
    description:
      "Verde profundo con detalles tierra para conectar con la naturaleza.",
    isPublic: true,
    createdAt: BigInt(Date.now()),
    author: { _isPrincipal: true } as any,
    pieces: [
      { itemType: "top", style: "Jacket", colorHex: "#166534" },
      { itemType: "bottom", style: "Pants", colorHex: "#14532D" },
      { itemType: "shoes", style: "Boots", colorHex: "#92400E" },
      { itemType: "accessory", style: "Bag", colorHex: "#78350F" },
    ],
  },
  {
    id: BigInt(6),
    name: "Burgundy Nights",
    description: "Profundo y opulento. Para eventos nocturnos especiales.",
    isPublic: true,
    createdAt: BigInt(Date.now()),
    author: { _isPrincipal: true } as any,
    pieces: [
      { itemType: "top", style: "Shirt", colorHex: "#7F1D1D" },
      { itemType: "bottom", style: "Pants", colorHex: "#1C1917" },
      { itemType: "shoes", style: "Heels", colorHex: "#7F1D1D" },
      { itemType: "accessory", style: "Bag", colorHex: "#292524" },
    ],
  },
];

const SKELETON_IDS = [
  "sk-a",
  "sk-b",
  "sk-c",
  "sk-d",
  "sk-e",
  "sk-f",
  "sk-g",
  "sk-h",
];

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
  index,
}: { design: OutfitDesign; index: number }) {
  const colors = getDesignColors(design.pieces);
  const topPiece = design.pieces.find((p) => p.itemType === "top");
  const bottomPiece = design.pieces.find((p) => p.itemType === "bottom");
  const shoesPiece = design.pieces.find((p) => p.itemType === "shoes");
  const accPiece = design.pieces.find((p) => p.itemType === "accessory");

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.07 }}
      data-ocid={`gallery.item.${index + 1}`}
    >
      <Link to="/design/$designId" params={{ designId: design.id.toString() }}>
        <div className="group bg-card border border-border rounded-lg overflow-hidden hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-black/30 cursor-pointer">
          <div className="flex h-1">
            {design.pieces.map((p) => (
              <div
                key={p.itemType}
                className="flex-1"
                style={{ backgroundColor: p.colorHex }}
              />
            ))}
          </div>
          <div className="p-4">
            <div className="flex items-center justify-center py-4 bg-muted/30 rounded-md mb-4">
              <OutfitFigure
                colors={colors}
                topStyle={topPiece?.style}
                bottomStyle={bottomPiece?.style}
                shoesStyle={shoesPiece?.style}
                accessoryStyle={accPiece?.style}
                size="sm"
              />
            </div>
            <h3 className="font-display text-base font-semibold mb-1 group-hover:text-primary transition-colors">
              {design.name}
            </h3>
            <p className="text-xs text-muted-foreground line-clamp-2">
              {design.description}
            </p>
            <div className="flex flex-wrap gap-1 mt-3">
              {design.pieces.slice(0, 3).map((piece) => (
                <Badge
                  key={piece.itemType}
                  variant="secondary"
                  className="text-[10px] px-2 py-0 font-body"
                >
                  {piece.style}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const { data: feedDesigns, isLoading } = usePublicFeed(0, 12);
  const { identity, loginStatus } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const [, setPage] = useState(0);

  const designs =
    feedDesigns && feedDesigns.length > 0 ? feedDesigns : SEED_DESIGNS;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="container py-16 md:py-24">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-xs font-body text-primary tracking-widest uppercase">
                  Fashion Design Studio
                </span>
              </div>
              <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight mb-4">
                Diseña tu <em className="text-primary not-italic">estilo</em>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 font-body leading-relaxed">
                Crea outfits únicos combinando prendas, colores y accesorios.
                Comparte tus diseños con la comunidad.
              </p>
              <div className="flex items-center gap-3">
                {isLoggedIn ? (
                  <Link to="/build">
                    <Button
                      size="lg"
                      data-ocid="hero.create.primary_button"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Crear diseño
                    </Button>
                  </Link>
                ) : (
                  <Link to="/build">
                    <Button
                      size="lg"
                      data-ocid="hero.explore.primary_button"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                    >
                      Explorar diseños
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                )}
                <Link to="/my-designs">
                  <Button
                    variant="outline"
                    size="lg"
                    data-ocid="hero.my_designs.secondary_button"
                    className="font-body"
                  >
                    Mis diseños
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="absolute right-8 top-8 opacity-20 hidden lg:block">
          <OutfitFigure
            colors={{
              top: "#C9A84C",
              bottom: "#1B3A6B",
              shoes: "#1A1A1A",
              accessory: "#C9A84C",
            }}
            size="lg"
          />
        </div>
      </section>

      {/* Gallery */}
      <section className="container py-12" data-ocid="gallery.section">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-semibold">Galería</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Diseños de la comunidad
            </p>
          </div>
          {isLoggedIn && (
            <Link to="/build">
              <Button
                variant="outline"
                size="sm"
                data-ocid="gallery.create.secondary_button"
              >
                <Plus className="w-4 h-4 mr-1" /> Nuevo diseño
              </Button>
            </Link>
          )}
        </div>

        {isLoading ? (
          <div
            data-ocid="gallery.loading_state"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {SKELETON_IDS.map((id) => (
              <div
                key={id}
                className="bg-card border border-border rounded-lg overflow-hidden"
              >
                <Skeleton className="h-48 w-full" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : designs.length === 0 ? (
          <div
            data-ocid="gallery.empty_state"
            className="text-center py-20 text-muted-foreground"
          >
            <p className="font-display text-xl mb-2">Sin diseños aún</p>
            <p className="text-sm">¡Sé el primero en crear un diseño!</p>
          </div>
        ) : (
          <AnimatePresence>
            <div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
              data-ocid="gallery.list"
            >
              {designs.map((design, i) => (
                <DesignCard
                  key={design.id.toString()}
                  design={design}
                  index={i}
                />
              ))}
            </div>
          </AnimatePresence>
        )}

        {!isLoading && designs.length >= 12 && (
          <div className="flex justify-center mt-10 gap-2">
            <Button
              variant="outline"
              size="sm"
              data-ocid="gallery.pagination_prev"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              data-ocid="gallery.pagination_next"
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
