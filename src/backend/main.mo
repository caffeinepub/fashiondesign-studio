import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

// Migrate on upgrade
(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  public type GarmentItem = {
    itemType : Text;
    colorHex : Text;
    style : Text;
  };

  public type OutfitDesign = {
    id : Nat;
    name : Text;
    description : Text;
    pieces : [GarmentItem];
    isPublic : Bool;
    author : Principal;
    createdAt : Int;
    priceInCents : ?Nat;
  };

  public type PurchaseRecord = {
    buyer : Principal;
    designId : Nat;
    timestamp : Int;
  };

  public type DesignWithPurchasers = {
    design : OutfitDesign;
    purchasers : [Principal];
  };

  module OutfitDesign {
    public func compareByCreatedAt(desc1 : OutfitDesign, desc2 : OutfitDesign) : Order.Order {
      Int.compare(desc2.createdAt, desc1.createdAt);
    };
  };

  type StripeConfig = {
    secretKey : Text;
    allowedCountries : [Text];
  };

  // Storage
  let designs = Map.empty<Nat, OutfitDesign>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextDesignId = 0;
  var stripeConfig : ?Stripe.StripeConfiguration = null;
  let purchaseRecords = List.empty<PurchaseRecord>();

  // Helper function to check if a user has purchased a design
  func userHasPurchased(buyer : Principal, designId : Nat) : Bool {
    let iter = purchaseRecords.values();
    iter.any(func(record) { record.buyer == buyer and record.designId == designId });
  };

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Design functions
  public shared ({ caller }) func createDesign(name : Text, description : Text, pieces : [GarmentItem], isPublic : Bool) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create designs");
    };
    let design : OutfitDesign = {
      id = nextDesignId;
      name;
      description;
      pieces;
      isPublic;
      author = caller;
      createdAt = Time.now();
      priceInCents = null;
    };
    designs.add(nextDesignId, design);
    nextDesignId += 1;
    design.id;
  };

  public shared ({ caller }) func updateDesign(designId : Nat, name : Text, description : Text, pieces : [GarmentItem], isPublic : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update designs");
    };
    let existing = switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?existing) { existing };
    };
    if (existing.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only author can update design");
    };
    let updated : OutfitDesign = {
      id = designId;
      name;
      description;
      pieces;
      isPublic;
      author = existing.author;
      createdAt = existing.createdAt;
      priceInCents = existing.priceInCents;
    };
    designs.add(designId, updated);
  };

  public shared ({ caller }) func deleteDesign(designId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete designs");
    };
    switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?existing) {
        if (existing.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only author can delete design");
        };
        designs.remove(designId);
      };
    };
  };

  public query ({ caller }) func getMyDesigns() : async [OutfitDesign] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access their designs");
    };
    let iter = designs.values();
    let filtered = iter.filter(func(design) { design.author == caller });
    filtered.toArray();
  };

  public query func getPublicDesignsFeed(page : Nat, pageSize : Nat) : async [OutfitDesign] {
    // Public feed - accessible to everyone including guests
    let iter = designs.values();
    let publicIter = iter.filter(func(design) { design.isPublic });
    let sortedArray = publicIter.toArray().sort(OutfitDesign.compareByCreatedAt);

    // Pagination
    let total = sortedArray.size();
    let start = page * pageSize;
    if (start >= total) { return [] };
    let end = Nat.min((start + pageSize), total);
    sortedArray.sliceToArray(start, end);
  };

  public query ({ caller }) func getDesignById(designId : Nat) : async OutfitDesign {
    switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?design) {
        // Allow access if: design is public, caller is author, caller purchased it, or caller is admin
        let isAuthor = design.author == caller;
        let hasPurchased = userHasPurchased(caller, designId);
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);

        if (not design.isPublic and not isAuthor and not hasPurchased and not isAdmin) {
          Runtime.trap("Unauthorized: Only author, purchasers, or admins can view private designs");
        };
        design;
      };
    };
  };

  public shared ({ caller }) func setDesignPrice(designId : Nat, priceInCents : ?Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set prices");
    };
    let existing = switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?existing) { existing };
    };
    if (existing.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only author can set price");
    };
    let updated : OutfitDesign = {
      id = designId;
      name = existing.name;
      description = existing.description;
      pieces = existing.pieces;
      isPublic = existing.isPublic;
      author = existing.author;
      createdAt = existing.createdAt;
      priceInCents;
    };
    designs.add(designId, updated);
  };

  public query func getMarketplaceDesigns() : async [OutfitDesign] {
    // Marketplace is public - accessible to everyone including guests
    let iter = designs.values();
    let forSaleIter = iter.filter(func(design) { design.priceInCents != null });
    forSaleIter.toArray();
  };

  // Payment integration
  public shared ({ caller }) func recordPurchase(designId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can purchase");
    };

    let design = switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?design) { design };
    };

    // Verify the design has a price set
    switch (design.priceInCents) {
      case (null) { Runtime.trap("Design is not for sale") };
      case (?_) {};
    };

    // Prevent buying your own design
    if (design.author == caller) {
      Runtime.trap("Cannot purchase your own design");
    };

    // Check if already purchased
    if (userHasPurchased(caller, designId)) {
      Runtime.trap("Design already purchased");
    };

    let record : PurchaseRecord = {
      buyer = caller;
      designId;
      timestamp = Time.now();
    };
    purchaseRecords.add(record);
  };

  public query ({ caller }) func hasPurchasedDesign(buyer : Principal, designId : Nat) : async Bool {
    // Users can only check their own purchases, or design authors can check for their designs, or admins
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check purchase status");
    };

    let isCheckingSelf = caller == buyer;
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    // Check if caller is the design author
    let isDesignAuthor = switch (designs.get(designId)) {
      case (null) { false };
      case (?design) { design.author == caller };
    };

    if (not isCheckingSelf and not isDesignAuthor and not isAdmin) {
      Runtime.trap("Unauthorized: Can only check your own purchases or purchases of your designs");
    };

    userHasPurchased(buyer, designId);
  };

  public query ({ caller }) func getBuyersForDesign(designId : Nat) : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view buyers");
    };

    // Only the design author or admins can see who bought their design
    let design = switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?design) { design };
    };

    if (design.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only design author can view buyers");
    };

    let iter = purchaseRecords.values();
    let filtered = iter.filter(func(record) { record.designId == designId });
    let mapped = filtered.map(func(record) { record.buyer });
    mapped.toArray();
  };

  public query ({ caller }) func getDesignWithPurchasers(designId : Nat) : async DesignWithPurchasers {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view design with purchasers");
    };

    let design = switch (designs.get(designId)) {
      case (null) { Runtime.trap("Design not found") };
      case (?design) { design };
    };

    // Only the design author or admins can see purchaser information
    if (design.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only design author can view purchasers");
    };

    let buyers = purchaseRecords.values().filter(func(r) { r.designId == designId }).map(func(r) { r.buyer });

    {
      design;
      purchasers = buyers.toArray();
    };
  };

  // Stripe integration
  public query func isStripeConfigured() : async Bool {
    switch (stripeConfig) {
      case (null) { false };
      case (?_) { true };
    };
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfig := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
