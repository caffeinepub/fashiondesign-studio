import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ChevronLeft,
  DollarSign,
  Globe,
  Loader2,
  Lock,
  Save,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import OutfitFigure from "../components/OutfitFigure";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateDesign,
  useDesignById,
  useSetDesignPrice,
  useUpdateDesign,
} from "../hooks/useQueries";

const FASHION_COLORS = [
  { name: "Midnight", hex: "#1A1A1A" },
  { name: "Ivory", hex: "#F5F0E8" },
  { name: "Navy", hex: "#1E3A5F" },
  { name: "Cobalt", hex: "#1D4ED8" },
  { name: "Forest", hex: "#166534" },
  { name: "Burgundy", hex: "#7F1D1D" },
  { name: "Terracotta", hex: "#B45309" },
  { name: "Camel", hex: "#D97706" },
  { name: "Blush", hex: "#FBCFE8" },
  { name: "Coral", hex: "#EF4444" },
  { name: "Lavender", hex: "#A78BFA" },
  { name: "Sage", hex: "#6B7280" },
];

const GARMENT_OPTIONS = {
  top: ["T-Shirt", "Shirt", "Hoodie", "Jacket"],
  bottom: ["Jeans", "Shorts", "Skirt", "Pants"],
  shoes: ["Sneakers", "Boots", "Heels", "Sandals"],
  accessory: ["Hat", "Bag", "Glasses", "Scarf"],
};

type GarmentType = keyof typeof GARMENT_OPTIONS;

interface PieceState {
  style: string;
  colorHex: string;
}

interface DesignState {
  top: PieceState;
  bottom: PieceState;
  shoes: PieceState;
  accessory: PieceState;
}

const DEFAULT_STATE: DesignState = {
  top: { style: "T-Shirt", colorHex: "#2C2C2C" },
  bottom: { style: "Jeans", colorHex: "#1B3A6B" },
  shoes: { style: "Sneakers", colorHex: "#F5F0E8" },
  accessory: { style: "Hat", colorHex: "#D97706" },
};

const GARMENT_LABELS: Record<GarmentType, string> = {
  top: "Parte Superior",
  bottom: "Parte Inferior",
  shoes: "Calzado",
  accessory: "Accesorio",
};

export default function DesignBuilderPage() {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { designId?: string };
  const editId = params.designId ? BigInt(params.designId) : null;

  const { identity, loginStatus, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;

  const { data: existingDesign } = useDesignById(editId);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [pieces, setPieces] = useState<DesignState>(DEFAULT_STATE);
  const [activeTab, setActiveTab] = useState<GarmentType>("top");
  const [priceInput, setPriceInput] = useState("");

  const createDesign = useCreateDesign();
  const updateDesign = useUpdateDesign();
  const setDesignPrice = useSetDesignPrice();
  const isPending =
    createDesign.isPending ||
    updateDesign.isPending ||
    setDesignPrice.isPending;

  useEffect(() => {
    if (existingDesign) {
      setName(existingDesign.name);
      setDescription(existingDesign.description);
      setIsPublic(existingDesign.isPublic);
      if (existingDesign.priceInCents) {
        setPriceInput((Number(existingDesign.priceInCents) / 100).toFixed(2));
      } else {
        setPriceInput("");
      }
      const newPieces = { ...DEFAULT_STATE };
      for (const piece of existingDesign.pieces) {
        const type = piece.itemType as GarmentType;
        if (type in newPieces) {
          newPieces[type] = { style: piece.style, colorHex: piece.colorHex };
        }
      }
      setPieces(newPieces);
    }
  }, [existingDesign]);

  const setStyle = (type: GarmentType, style: string) => {
    setPieces((prev) => ({ ...prev, [type]: { ...prev[type], style } }));
  };

  const setColor = (type: GarmentType, colorHex: string) => {
    setPieces((prev) => ({ ...prev, [type]: { ...prev[type], colorHex } }));
  };

  const handleSave = async () => {
    if (!isLoggedIn) {
      login();
      return;
    }
    if (!name.trim()) {
      toast.error("Por favor ingresa un nombre para el diseño.");
      return;
    }

    const piecesArray = (
      Object.entries(pieces) as [GarmentType, PieceState][]
    ).map(([itemType, piece]) => ({
      itemType,
      style: piece.style,
      colorHex: piece.colorHex,
    }));

    // Compute price in cents
    let priceInCents: bigint | null = null;
    if (priceInput.trim() !== "") {
      const parsed = Number.parseFloat(priceInput);
      if (!Number.isNaN(parsed) && parsed > 0) {
        priceInCents = BigInt(Math.round(parsed * 100));
      }
    }

    try {
      if (editId) {
        await updateDesign.mutateAsync({
          designId: editId,
          name: name.trim(),
          description: description.trim(),
          pieces: piecesArray,
          isPublic,
        });
        await setDesignPrice.mutateAsync({ designId: editId, priceInCents });
        toast.success("Diseño actualizado.");
      } else {
        const newId = await createDesign.mutateAsync({
          name: name.trim(),
          description: description.trim(),
          pieces: piecesArray,
          isPublic,
        });
        if (priceInCents !== null) {
          await setDesignPrice.mutateAsync({ designId: newId, priceInCents });
        }
        toast.success("Diseño guardado.");
      }
      navigate({ to: "/my-designs" });
    } catch {
      toast.error("Error al guardar el diseño. Intenta de nuevo.");
    }
  };

  const colors = {
    top: pieces.top.colorHex,
    bottom: pieces.bottom.colorHex,
    shoes: pieces.shoes.colorHex,
    accessory: pieces.accessory.colorHex,
  };

  return (
    <div className="container py-8">
      <div className="flex items-center gap-2 mb-6">
        <Link to="/" data-ocid="builder.back.link">
          <Button
            variant="ghost"
            size="sm"
            className="font-body text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Galería
          </Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-body">
          {editId ? "Editar diseño" : "Nuevo diseño"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-8">
        {/* Preview Panel */}
        <div className="order-1 lg:order-none">
          <div className="sticky top-24">
            <motion.div
              className="bg-card border border-border rounded-xl p-6 flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              data-ocid="builder.preview.panel"
            >
              <h2 className="font-display text-lg font-semibold mb-4 self-start">
                {name || "Tu diseño"}
              </h2>
              <div className="bg-muted/30 rounded-lg w-full flex items-center justify-center py-6">
                <OutfitFigure
                  colors={colors}
                  topStyle={pieces.top.style}
                  bottomStyle={pieces.bottom.style}
                  shoesStyle={pieces.shoes.style}
                  accessoryStyle={pieces.accessory.style}
                  size="lg"
                />
              </div>
              <div className="w-full mt-4 space-y-2">
                {(Object.entries(pieces) as [GarmentType, PieceState][]).map(
                  ([type, piece]) => (
                    <div
                      key={type}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-muted-foreground font-body">
                        {GARMENT_LABELS[type]}
                      </span>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full border border-border"
                          style={{ backgroundColor: piece.colorHex }}
                        />
                        <span className="font-body text-xs">{piece.style}</span>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Editor Panel */}
        <div className="space-y-6" data-ocid="builder.editor">
          <motion.div
            className="bg-card border border-border rounded-xl p-6 space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <h3 className="font-display text-base font-semibold">
              Información
            </h3>
            <div className="space-y-3">
              <div>
                <Label
                  htmlFor="design-name"
                  className="font-body text-sm mb-1.5 block"
                >
                  Nombre del diseño *
                </Label>
                <Input
                  id="design-name"
                  data-ocid="builder.name.input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ej. Summer Vibes 2025"
                  className="font-body"
                  maxLength={60}
                />
              </div>
              <div>
                <Label
                  htmlFor="design-desc"
                  className="font-body text-sm mb-1.5 block"
                >
                  Descripción
                </Label>
                <Textarea
                  id="design-desc"
                  data-ocid="builder.description.textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe tu diseño..."
                  className="font-body resize-none"
                  rows={2}
                  maxLength={200}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isPublic ? (
                    <Globe className="w-4 h-4 text-primary" />
                  ) : (
                    <Lock className="w-4 h-4 text-muted-foreground" />
                  )}
                  <Label
                    htmlFor="public-toggle"
                    className="font-body text-sm cursor-pointer"
                  >
                    {isPublic ? "Público" : "Privado"}
                  </Label>
                </div>
                <Switch
                  id="public-toggle"
                  data-ocid="builder.public.switch"
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                />
              </div>
              {/* Price input */}
              <div>
                <Label
                  htmlFor="design-price"
                  className="font-body text-sm mb-1.5 flex items-center gap-1.5"
                >
                  <DollarSign className="w-3.5 h-3.5 text-primary" />
                  Precio de venta (USD)
                  <span className="text-muted-foreground text-xs">
                    (opcional)
                  </span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-body text-sm">
                    $
                  </span>
                  <Input
                    id="design-price"
                    data-ocid="builder.price.input"
                    type="number"
                    min="0"
                    step="0.01"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="0.00"
                    className="font-body pl-7"
                  />
                </div>
                <p className="text-xs text-muted-foreground font-body mt-1">
                  Deja vacío para no ponerlo en venta
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="bg-card border border-border rounded-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <h3 className="font-display text-base font-semibold mb-4">
              Prendas
            </h3>
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as GarmentType)}
            >
              <TabsList className="w-full grid grid-cols-4 mb-6">
                {(Object.keys(GARMENT_OPTIONS) as GarmentType[]).map((type) => (
                  <TabsTrigger
                    key={type}
                    value={type}
                    data-ocid={`builder.${type}.tab`}
                    className="font-body text-xs relative"
                  >
                    <span className="relative z-10">
                      {GARMENT_LABELS[type].split(" ")[0]}
                    </span>
                    <span
                      className="absolute top-1 right-1 w-2 h-2 rounded-full border border-border"
                      style={{ backgroundColor: pieces[type].colorHex }}
                    />
                  </TabsTrigger>
                ))}
              </TabsList>

              {(Object.keys(GARMENT_OPTIONS) as GarmentType[]).map((type) => (
                <TabsContent key={type} value={type} className="space-y-5">
                  <div>
                    <p className="text-xs text-muted-foreground font-body uppercase tracking-wider mb-3">
                      Estilo
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {GARMENT_OPTIONS[type].map((style) => (
                        <button
                          key={style}
                          type="button"
                          data-ocid={`builder.${type}.style.button`}
                          onClick={() => setStyle(type, style)}
                          className={`px-3 py-2.5 rounded-lg border text-sm font-body transition-all duration-200 text-left ${
                            pieces[type].style === style
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            {style}
                            {pieces[type].style === style && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] px-1 py-0"
                              >
                                ✓
                              </Badge>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground font-body uppercase tracking-wider mb-3">
                      Color
                    </p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {FASHION_COLORS.map((color) => (
                        <button
                          key={color.hex}
                          type="button"
                          data-ocid={`builder.${type}.color.toggle`}
                          title={color.name}
                          className={`color-swatch w-7 h-7 rounded-full border-2 ${
                            pieces[type].colorHex === color.hex
                              ? "selected border-primary"
                              : "border-transparent"
                          }`}
                          style={{ backgroundColor: color.hex }}
                          onClick={() => setColor(type, color.hex)}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-md border border-border flex-shrink-0"
                        style={{ backgroundColor: pieces[type].colorHex }}
                      />
                      <Input
                        data-ocid={`builder.${type}.color.input`}
                        value={pieces[type].colorHex}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^#([0-9A-Fa-f]{0,6})$/.test(val)) {
                            setColor(type, val);
                          }
                        }}
                        className="font-body text-sm w-32"
                        maxLength={7}
                        placeholder="#000000"
                      />
                      <span className="text-xs text-muted-foreground font-body">
                        {FASHION_COLORS.find(
                          (c) => c.hex === pieces[type].colorHex,
                        )?.name ?? "Custom"}
                      </span>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            {isLoggedIn ? (
              <Button
                size="lg"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                data-ocid="builder.save.submit_button"
                onClick={handleSave}
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isPending
                  ? "Guardando..."
                  : editId
                    ? "Actualizar diseño"
                    : "Guardar diseño"}
              </Button>
            ) : (
              <div className="text-center space-y-3">
                <p className="text-sm text-muted-foreground font-body">
                  Inicia sesión para guardar tu diseño
                </p>
                <Button
                  size="lg"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                  data-ocid="builder.login.primary_button"
                  onClick={() => login()}
                >
                  Iniciar sesión
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
