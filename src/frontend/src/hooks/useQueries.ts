import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GarmentItem, OutfitDesign, ShoppingItem } from "../backend.d";
import { useActor } from "./useActor";

export function usePublicFeed(page = 0, pageSize = 12) {
  const { actor, isFetching } = useActor();
  return useQuery<OutfitDesign[]>({
    queryKey: ["publicFeed", page, pageSize],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPublicDesignsFeed(BigInt(page), BigInt(pageSize));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyDesigns() {
  const { actor, isFetching } = useActor();
  return useQuery<OutfitDesign[]>({
    queryKey: ["myDesigns"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyDesigns();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDesignById(designId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<OutfitDesign | null>({
    queryKey: ["design", designId?.toString()],
    queryFn: async () => {
      if (!actor || designId === null) return null;
      return actor.getDesignById(designId);
    },
    enabled: !!actor && !isFetching && designId !== null,
  });
}

export function useMarketplaceDesigns() {
  const { actor, isFetching } = useActor();
  return useQuery<OutfitDesign[]>({
    queryKey: ["marketplace"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMarketplaceDesigns();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateDesign() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
      pieces,
      isPublic,
    }: {
      name: string;
      description: string;
      pieces: GarmentItem[];
      isPublic: boolean;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createDesign(name, description, pieces, isPublic);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myDesigns"] });
      queryClient.invalidateQueries({ queryKey: ["publicFeed"] });
    },
  });
}

export function useUpdateDesign() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      designId,
      name,
      description,
      pieces,
      isPublic,
    }: {
      designId: bigint;
      name: string;
      description: string;
      pieces: GarmentItem[];
      isPublic: boolean;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateDesign(designId, name, description, pieces, isPublic);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["myDesigns"] });
      queryClient.invalidateQueries({ queryKey: ["publicFeed"] });
      queryClient.invalidateQueries({
        queryKey: ["design", vars.designId.toString()],
      });
    },
  });
}

export function useDeleteDesign() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (designId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteDesign(designId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myDesigns"] });
      queryClient.invalidateQueries({ queryKey: ["publicFeed"] });
    },
  });
}

export function useSetDesignPrice() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      designId,
      priceInCents,
    }: {
      designId: bigint;
      priceInCents: bigint | null;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.setDesignPrice(designId, priceInCents);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["myDesigns"] });
      queryClient.invalidateQueries({ queryKey: ["marketplace"] });
      queryClient.invalidateQueries({
        queryKey: ["design", vars.designId.toString()],
      });
    },
  });
}

export function useRecordPurchase() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (designId: bigint) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.recordPurchase(designId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace"] });
    },
  });
}

export function useCheckoutSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      items,
      successUrl,
      cancelUrl,
    }: {
      items: ShoppingItem[];
      successUrl: string;
      cancelUrl: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createCheckoutSession(items, successUrl, cancelUrl);
    },
  });
}

export function useStripeSessionStatus(sessionId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["stripeSession", sessionId],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getStripeSessionStatus(sessionId);
    },
    enabled: !!actor && !isFetching && !!sessionId,
    retry: false,
  });
}
