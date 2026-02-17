import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Iter "mo:base/Iter";
import Debug "mo:base/Debug";
import Text "mo:base/Text";
import Time "mo:base/Time";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // User Profiles
  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    address : Text;
    createdAt : Int;
  };

  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  var userProfiles = principalMap.empty<UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can access profiles");
    };
    principalMap.get(userProfiles, caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own profile");
    };
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  // Consultation Booking
  public type Consultation = {
    id : Text;
    user : Principal;
    type_ : { #free; #paid };
    status : { #scheduled; #completed; #cancelled };
    scheduledTime : Int;
    createdAt : Int;
    paymentSessionId : ?Text;
  };

  transient let textMap = OrderedMap.Make<Text>(Text.compare);
  var consultations = textMap.empty<Consultation>();

  public shared ({ caller }) func bookConsultation(consultation : Consultation) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can book consultations");
    };
    // Verify that the caller is booking for themselves
    if (caller != consultation.user) {
      Debug.trap("Unauthorized: Can only book consultations for yourself");
    };
    consultations := textMap.put(consultations, consultation.id, consultation);
  };

  public query ({ caller }) func getConsultations() : async [Consultation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can view all consultations");
    };
    Iter.toArray(textMap.vals(consultations));
  };

  public query ({ caller }) func getUserConsultations(user : Principal) : async [Consultation] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own consultations");
    };
    Iter.toArray(
      Iter.filter(
        textMap.vals(consultations),
        func(c : Consultation) : Bool { c.user == user },
      )
    );
  };

  public shared ({ caller }) func updateConsultationStatus(id : Text, status : { #scheduled; #completed; #cancelled }) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can update consultation status");
    };
    switch (textMap.get(consultations, id)) {
      case (null) { Debug.trap("Consultation not found") };
      case (?consultation) {
        let updated = {
          consultation with
          status
        };
        consultations := textMap.put(consultations, id, updated);
      };
    };
  };

  // Educational Content
  public type EducationalContent = {
    id : Text;
    title : Text;
    description : Text;
    type_ : { #video; #ebook };
    category : Text;
    file : Storage.ExternalBlob;
    createdAt : Int;
  };

  var educationalContent = textMap.empty<EducationalContent>();

  public shared ({ caller }) func addEducationalContent(content : EducationalContent) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can add content");
    };
    educationalContent := textMap.put(educationalContent, content.id, content);
  };

  public query func getEducationalContent() : async [EducationalContent] {
    Iter.toArray(textMap.vals(educationalContent));
  };

  public shared ({ caller }) func deleteEducationalContent(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can delete content");
    };
    educationalContent := textMap.delete(educationalContent, id);
  };

  // Client Progress Tracking
  public type ClientProgress = {
    id : Text;
    user : Principal;
    status : Text;
    milestones : [Text];
    lastUpdated : Int;
  };

  var clientProgress = textMap.empty<ClientProgress>();

  public shared ({ caller }) func updateClientProgress(progress : ClientProgress) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can update progress");
    };
    clientProgress := textMap.put(clientProgress, progress.id, progress);
  };

  public query ({ caller }) func getClientProgress(user : Principal) : async [ClientProgress] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own progress");
    };
    Iter.toArray(
      Iter.filter(
        textMap.vals(clientProgress),
        func(p : ClientProgress) : Bool { p.user == user },
      )
    );
  };

  // Testimonials
  public type Testimonial = {
    id : Text;
    user : Principal;
    content : Text;
    rating : Nat;
    createdAt : Int;
  };

  var testimonials = textMap.empty<Testimonial>();

  public shared ({ caller }) func addTestimonial(testimonial : Testimonial) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can add testimonials");
    };
    // Verify that the caller is adding testimonial for themselves
    if (caller != testimonial.user) {
      Debug.trap("Unauthorized: Can only add testimonials for yourself");
    };
    testimonials := textMap.put(testimonials, testimonial.id, testimonial);
  };

  public query func getTestimonials() : async [Testimonial] {
    Iter.toArray(textMap.vals(testimonials));
  };

  // Stripe Integration
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Debug.trap("Stripe needs to be configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can create checkout sessions");
    };
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  // HTTP Outcalls
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // File Storage
  let storage = Storage.new();
  include MixinStorage(storage);

  // Helper Functions
  public func getCurrentTime() : async Int {
    Time.now();
  };
};
