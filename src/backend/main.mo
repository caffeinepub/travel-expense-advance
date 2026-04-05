import Text "mo:core/Text";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type TransportMode = {
    #bus;
    #auto;
    #cab;
    #train;
    #other;
  };

  type RequestStatus = {
    #pendingApproval;
    #inReview;
    #approved;
    #paid;
  };

  type HotelDetails = {
    hotelName : Text;
    rentPerNight : Float;
    currentLocation : Text;
    contactNumber : Text;
  };

  type AdvanceRequest = {
    id : Text;
    owner : Principal;
    employeeName : Text;
    destination : Text;
    transportMode : TransportMode;
    estimatedAmount : Float;
    tripStartDate : Int;
    tripEndDate : Int;
    purpose : Text;
    status : RequestStatus;
    submittedAt : Int;
    hotelDetails : HotelDetails;
  };

  module AdvanceRequest {
    public func compare(a : AdvanceRequest, b : AdvanceRequest) : Order.Order {
      Text.compare(a.id, b.id);
    };
  };

  type AdvanceRequestInput = {
    employeeName : Text;
    destination : Text;
    transportMode : TransportMode;
    estimatedAmount : Float;
    tripStartDate : Int;
    tripEndDate : Int;
    purpose : Text;
    hotelDetails : HotelDetails;
  };

  type RequestSummary = {
    status : RequestStatus;
    count : Nat;
    totalAmount : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let requests = Map.empty<Text, AdvanceRequest>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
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

  // Helper function to check if request exists
  func getRequestInternal(id : Text) : AdvanceRequest {
    switch (requests.get(id)) {
      case (null) {
        Runtime.trap("Advance request does not exist");
      };
      case (?request) { request };
    };
  };

  // Public shared functions

  // Submit new advance request (authenticated users)
  public shared ({ caller }) func submitAdvanceRequest(requestInput : AdvanceRequestInput) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit requests");
    };

    let id = requestInput.employeeName.concat(Time.now().toText());
    let newRequest : AdvanceRequest = {
      id;
      owner = caller;
      employeeName = requestInput.employeeName;
      destination = requestInput.destination;
      transportMode = requestInput.transportMode;
      estimatedAmount = requestInput.estimatedAmount;
      tripStartDate = requestInput.tripStartDate;
      tripEndDate = requestInput.tripEndDate;
      purpose = requestInput.purpose;
      status = #pendingApproval;
      submittedAt = Time.now();
      hotelDetails = requestInput.hotelDetails;
    };

    requests.add(id, newRequest);
    id;
  };

  // Get all requests for the caller (users can only view their own requests)
  public query ({ caller }) func getMyRequests() : async [AdvanceRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their requests");
    };

    requests.values().toArray().filter(
      func(r) { r.owner == caller }
    ).sort();
  };

  // Get all requests for a specific employee (admin only or owner)
  public query ({ caller }) func getRequestsByEmployee(employeeName : Text) : async [AdvanceRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view requests");
    };

    let filteredRequests = requests.values().toArray().filter(
      func(r) { r.employeeName == employeeName }
    );

    // Users can only view their own requests, admins can view any
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      // Verify that all filtered requests belong to the caller
      for (request in filteredRequests.vals()) {
        if (request.owner != caller) {
          Runtime.trap("Unauthorized: Can only view your own requests");
        };
      };
    };

    filteredRequests.sort();
  };

  // Get all requests (admin only)
  public query ({ caller }) func getAllRequests() : async [AdvanceRequest] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all requests");
    };
    requests.values().toArray().sort();
  };

  // Update request status (admin only)
  public shared ({ caller }) func updateRequestStatus(id : Text, status : RequestStatus) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update request status");
    };

    let request = getRequestInternal(id);
    let updatedRequest = {
      id = request.id;
      owner = request.owner;
      employeeName = request.employeeName;
      destination = request.destination;
      transportMode = request.transportMode;
      estimatedAmount = request.estimatedAmount;
      tripStartDate = request.tripStartDate;
      tripEndDate = request.tripEndDate;
      purpose = request.purpose;
      status;
      submittedAt = request.submittedAt;
      hotelDetails = request.hotelDetails;
    };

    requests.add(id, updatedRequest);
  };

  // Get requests by status (admin only)
  public query ({ caller }) func getRequestsByStatus(status : RequestStatus) : async [AdvanceRequest] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view requests by status");
    };

    requests.values().toArray().filter(
      func(r) { r.status == status }
    ).sort();
  };

  // Get summary stats (admin only)
  public query ({ caller }) func getSummaryStats() : async [RequestSummary] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view summary stats");
    };

    let pendingCount = requests.values().toArray().filter(
      func(r) { r.status == #pendingApproval }
    ).size();

    let inReviewCount = requests.values().toArray().filter(
      func(r) { r.status == #inReview }
    ).size();

    let approvedCount = requests.values().toArray().filter(
      func(r) { r.status == #approved }
    ).size();

    let paidCount = requests.values().toArray().filter(
      func(r) { r.status == #paid }
    ).size();

    let pendingTotal = requests.values().toArray().filter(
      func(r) { r.status == #pendingApproval }
    ).foldLeft(0.0, func(sum, req) { sum + req.estimatedAmount });

    let inReviewTotal = requests.values().toArray().filter(
      func(r) { r.status == #inReview }
    ).foldLeft(0.0, func(sum, req) { sum + req.estimatedAmount });

    let approvedTotal = requests.values().toArray().filter(
      func(r) { r.status == #approved }
    ).foldLeft(0.0, func(sum, req) { sum + req.estimatedAmount });

    let paidTotal = requests.values().toArray().filter(
      func(r) { r.status == #paid }
    ).foldLeft(0.0, func(sum, req) { sum + req.estimatedAmount });

    [
      {
        status = #pendingApproval;
        count = pendingCount;
        totalAmount = pendingTotal;
      },
      {
        status = #inReview;
        count = inReviewCount;
        totalAmount = inReviewTotal;
      },
      {
        status = #approved;
        count = approvedCount;
        totalAmount = approvedTotal;
      },
      {
        status = #paid;
        count = paidCount;
        totalAmount = paidTotal;
      },
    ];
  };
};
