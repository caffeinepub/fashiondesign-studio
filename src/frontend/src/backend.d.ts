import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface DesignWithPurchasers {
    design: OutfitDesign;
    purchasers: Array<Principal>;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface OutfitDesign {
    id: bigint;
    name: string;
    createdAt: bigint;
    description: string;
    author: Principal;
    pieces: Array<GarmentItem>;
    isPublic: boolean;
    priceInCents?: bigint;
}
export interface GarmentItem {
    style: string;
    colorHex: string;
    itemType: string;
}
export interface UserProfile {
    name: string;
}
export interface http_header {
    value: string;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createDesign(name: string, description: string, pieces: Array<GarmentItem>, isPublic: boolean): Promise<bigint>;
    deleteDesign(designId: bigint): Promise<void>;
    getBuyersForDesign(designId: bigint): Promise<Array<Principal>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDesignById(designId: bigint): Promise<OutfitDesign>;
    getDesignWithPurchasers(designId: bigint): Promise<DesignWithPurchasers>;
    getMarketplaceDesigns(): Promise<Array<OutfitDesign>>;
    getMyDesigns(): Promise<Array<OutfitDesign>>;
    getPublicDesignsFeed(page: bigint, pageSize: bigint): Promise<Array<OutfitDesign>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasPurchasedDesign(buyer: Principal, designId: bigint): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    recordPurchase(designId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setDesignPrice(designId: bigint, priceInCents: bigint | null): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateDesign(designId: bigint, name: string, description: string, pieces: Array<GarmentItem>, isPublic: boolean): Promise<void>;
}
