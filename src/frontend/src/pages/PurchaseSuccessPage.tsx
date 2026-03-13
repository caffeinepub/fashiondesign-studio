import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useRecordPurchase, useStripeSessionStatus } from "../hooks/useQueries";

export default function PurchaseSuccessPage() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get("session_id");
  const designIdStr = params.get("designId");
  const designId = designIdStr ? BigInt(designIdStr) : null;

  const { data: status, isLoading } = useStripeSessionStatus(sessionId);
  const recordPurchase = useRecordPurchase();
  const recorded = useRef(false);

  const handleRecord = useCallback(
    (id: bigint) => {
      recordPurchase.mutateAsync(id).catch(() => {
        toast.error("No se pudo registrar la compra. Contacta soporte.");
      });
    },
    [recordPurchase],
  );

  useEffect(() => {
    if (status?.__kind__ === "completed" && designId && !recorded.current) {
      recorded.current = true;
      handleRecord(designId);
    }
  }, [status, designId, handleRecord]);

  if (!sessionId || !designId) {
    return (
      <div className="container py-24 text-center">
        <p className="font-display text-2xl mb-4">Parámetros inválidos</p>
        <Button
          onClick={() => navigate({ to: "/" })}
          data-ocid="purchase.back.button"
        >
          Ir al inicio
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-24 flex flex-col items-center text-center max-w-lg mx-auto">
      {isLoading && (
        <div data-ocid="purchase.loading_state" className="space-y-4 w-full">
          <Skeleton className="h-16 w-16 rounded-full mx-auto" />
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-4 w-48 mx-auto" />
          <div className="flex items-center justify-center gap-2 mt-4">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground font-body">
              Verificando pago...
            </p>
          </div>
        </div>
      )}

      {!isLoading && status?.__kind__ === "completed" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="space-y-6"
          data-ocid="purchase.success_state"
        >
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold mb-2">
              ¡Compra exitosa!
            </h1>
            <p className="text-muted-foreground font-body">
              Tu compra fue procesada. Ya puedes disfrutar del diseño.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/design/$designId" params={{ designId: designIdStr! }}>
              <Button
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                data-ocid="purchase.view_design.primary_button"
              >
                Ver diseño
              </Button>
            </Link>
            <Link to="/marketplace">
              <Button
                variant="outline"
                data-ocid="purchase.marketplace.secondary_button"
                className="font-body"
              >
                Seguir explorando
              </Button>
            </Link>
          </div>
        </motion.div>
      )}

      {!isLoading && status?.__kind__ === "failed" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="space-y-6"
          data-ocid="purchase.error_state"
        >
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <XCircle className="w-10 h-10 text-destructive" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold mb-2">
              Pago fallido
            </h1>
            <p className="text-muted-foreground font-body">
              {status.failed.error ||
                "Hubo un problema con tu pago. Intenta de nuevo."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/marketplace">
              <Button
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-body"
                data-ocid="purchase.retry.primary_button"
              >
                Volver al mercado
              </Button>
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
