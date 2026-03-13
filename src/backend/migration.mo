import Map "mo:core/Map";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Stripe "stripe/stripe";

module {
  type OldGarmentItem = {
    itemType : Text;
    colorHex : Text;
    style : Text;
  };

  type OldOutfitDesign = {
    id : Nat;
    name : Text;
    description : Text;
    pieces : [OldGarmentItem];
    isPublic : Bool;
    author : Principal;
    createdAt : Int;
  };

  // Old actor type
  type OldActor = {
    designs : Map.Map<Nat, OldOutfitDesign>;
    userProfiles : Map.Map<Principal, { name : Text }>;
    nextDesignId : Nat;
  };

  // New actor type
  type NewActor = {
    designs : Map.Map<Nat, NewOutfitDesign>;
    userProfiles : Map.Map<Principal, { name : Text }>;
    nextDesignId : Nat;
    stripeConfig : ?Stripe.StripeConfiguration;
    purchaseRecords : List.List<{ buyer : Principal; designId : Nat; timestamp : Int }>;
  };

  type NewOutfitDesign = {
    id : Nat;
    name : Text;
    description : Text;
    pieces : [OldGarmentItem];
    isPublic : Bool;
    author : Principal;
    createdAt : Int;
    priceInCents : ?Nat;
  };

  public func run(old : OldActor) : NewActor {
    let newDesigns = old.designs.map<Nat, OldOutfitDesign, NewOutfitDesign>(
      func(_id, oldDesign) {
        {
          oldDesign with
          priceInCents = null; // Default price for existing designs
        };
      }
    );

    {
      old with
      designs = newDesigns;
      stripeConfig = null;
      purchaseRecords = List.empty<{ buyer : Principal; designId : Nat; timestamp : Int }>();
    };
  };
};
