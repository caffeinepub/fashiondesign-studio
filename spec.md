# FashionDesign Studio

## Current State
App allows users to create outfit designs (choosing garments, colors, styles), save them, and share to a public gallery. Backend has OutfitDesign with id, name, description, pieces, isPublic, author, createdAt. No pricing or payments exist.

## Requested Changes (Diff)

### Add
- `price` field (optional, in USD cents) to OutfitDesign -- when set, design is "for sale"
- Backend functions: `setDesignPrice(designId, price)`, `getDesignPurchases(designId)`, `recordPurchase(designId, buyerPrincipal)`
- Stripe payment integration: users can set a price on their designs; buyers see a "Buy" button and pay via Stripe Checkout
- A "Marketplace" page listing all designs for sale with price badges
- Purchase confirmation flow with success/cancel redirect handling

### Modify
- `OutfitDesign` type: add optional `price: ?Nat` field (USD cents)
- `createDesign` and `updateDesign`: accept optional price parameter
- `DesignDetailPage`: show price and Buy button if design is for sale and viewer is not the owner
- `DesignBuilderPage`: add optional price input field when saving/editing
- Header: add "Marketplace" nav link

### Remove
- Nothing removed

## Implementation Plan
1. Add `price: ?Nat` to OutfitDesign type in backend
2. Update createDesign/updateDesign to accept `?Nat` price
3. Add `setDesignPrice`, `getDesignsForSale`, `recordPurchase`, `hasPurchased` backend functions
4. Integrate Stripe component for checkout session creation and webhook handling
5. Frontend: add price input to DesignBuilderPage
6. Frontend: add Buy button with Stripe Checkout on DesignDetailPage
7. Frontend: create MarketplacePage listing designs for sale
8. Frontend: handle Stripe success/cancel URL redirects
9. Add Marketplace link to Header
