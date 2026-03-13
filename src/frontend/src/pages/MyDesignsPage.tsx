import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Globe, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import type { GarmentItem, OutfitDesign } from "../backend.d";
import OutfitFigure from "../components/OutfitFigure";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeleteDesign, useMyDesigns } from "../hooks/useQueries";

const SKELETON_IDS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"];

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
}: {
  design: OutfitDesign;
  index: number;
  onDelete: (id: bigint) => void;
}) {
  const navigate = useNavigate();
  const colors = getDesignColors(design.pieces);
  const topPiece = design.pieces.find((p) => p.itemType === "top");
  const bottomPiece = design.pieces.find((p) => p.itemType === "bottom");
  const shoesPiece = design.pieces.find((p) => p.itemType === "shoes");
  const accPiece = design.pieces.find((p) => p.itemType === "accessory");
  const deleteDesign = useDeleteDesign();

  const handleDelete = async () => {
    try {
      await deleteDesign.mutateAsync(design.id);
      toast.success("Diseño eliminado.");
    } catch {
      toast.error("Error al eliminar. Intenta de nuevo.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      data-ocid={`mydesigns.item.${index + 1}`}
      className="bg-card border border-border rounded-xl overflow-hidden group hover:border-primary/40 transition-all duration-300"
    >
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
        <div className="flex items-center justify-center py-4 bg-muted/30 rounded-lg mb-4">
          <OutfitFigure
            colors={colors}
            topStyle={topPiece?.style}
            bottomStyle={bottomPiece?.style}
            shoesStyle={shoesPiece?.style}
            accessoryStyle={accPiece?.style}
            size="sm"
          />
        </div>
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display text-base font-semibold leading-tight">
            {design.name}
          </h3>
          <Badge
            variant={design.isPublic ? "secondary" : "outline"}
            className="text-[10px] flex-shrink-0 font-body"
          >
            {design.isPublic ? (
              <>
                <Globe className="w-2.5 h-2.5 mr-1" />
                Público
              </>
            ) : (
              <>
                <Lock className="w-2.5 h-2.5 mr-1" />
                Privado
              </>
            )}
          </Badge>
        </div>
        {design.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 font-body mb-3">
            {design.description}
          </p>
        )}
        <div className="flex flex-wrap gap-1 mb-4">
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
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            data-ocid={`mydesigns.view.button.${index + 1}`}
            className="flex-1 font-body text-xs"
            onClick={() =>
              navigate({
                to: "/design/$designId",
                params: { designId: design.id.toString() },
              })
            }
          >
            <Eye className="w-3.5 h-3.5 mr-1" /> Ver
          </Button>
          <Button
            variant="outline"
            size="sm"
            data-ocid={`mydesigns.edit.button.${index + 1}`}
            className="flex-1 font-body text-xs"
            onClick={() =>
              navigate({
                to: "/build/$designId",
                params: { designId: design.id.toString() },
              })
            }
          >
            <Pencil className="w-3.5 h-3.5 mr-1" /> Editar
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                data-ocid={`mydesigns.delete.open_modal_button.${index + 1}`}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="mydesigns.delete.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-display">
                  ¿Eliminar diseño?
                </AlertDialogTitle>
                <AlertDialogDescription className="font-body">
                  Esta acción no se puede deshacer. El diseño "{design.name}"
                  será eliminado permanentemente.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  data-ocid="mydesigns.delete.cancel_button"
                  className="font-body"
                >
                  Cancelar
                </AlertDialogCancel>
                <AlertDialogAction
                  data-ocid="mydesigns.delete.confirm_button"
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-body"
                >
                  Eliminar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </motion.div>
  );
}

export default function MyDesignsPage() {
  const { identity, loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const { data: designs, isLoading } = useMyDesigns();

  if (!isLoggedIn) {
    return (
      <div
        className="container py-20 text-center"
        data-ocid="mydesigns.auth.section"
      >
        <h2 className="font-display text-3xl font-semibold mb-3">
          Mis Diseños
        </h2>
        <p className="text-muted-foreground font-body mb-6">
          Inicia sesión para ver y gestionar tus diseños.
        </p>
        <Button
          data-ocid="mydesigns.login.primary_button"
          onClick={() => login()}
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
        >
          Iniciar sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="font-display text-3xl font-semibold">Mis Diseños</h2>
          <p className="text-sm text-muted-foreground mt-1 font-body">
            {designs?.length ?? 0} diseño
            {(designs?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
        <Link to="/build">
          <Button
            data-ocid="mydesigns.create.primary_button"
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
          >
            <Plus className="w-4 h-4 mr-1" /> Nuevo diseño
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div
          data-ocid="mydesigns.loading_state"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {SKELETON_IDS.map((id) => (
            <div
              key={id}
              className="bg-card border border-border rounded-xl overflow-hidden"
            >
              <Skeleton className="h-44 w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : !designs || designs.length === 0 ? (
        <div
          data-ocid="mydesigns.empty_state"
          className="text-center py-20 border border-dashed border-border rounded-xl"
        >
          <div className="flex justify-center mb-4">
            <OutfitFigure
              colors={{
                top: "#333",
                bottom: "#222",
                shoes: "#1A1A1A",
                accessory: "#444",
              }}
              size="md"
            />
          </div>
          <p className="font-display text-xl mb-2">Sin diseños aún</p>
          <p className="text-sm text-muted-foreground font-body mb-6">
            Crea tu primer diseño de moda
          </p>
          <Link to="/build">
            <Button
              data-ocid="mydesigns.empty.create.primary_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
            >
              <Plus className="w-4 h-4 mr-1" /> Crear ahora
            </Button>
          </Link>
        </div>
      ) : (
        <AnimatePresence>
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            data-ocid="mydesigns.list"
          >
            {designs.map((design, i) => (
              <DesignCard
                key={design.id.toString()}
                design={design}
                index={i}
                onDelete={() => {}}
              />
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
