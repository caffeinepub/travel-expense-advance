import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AdvanceRequest {
    id: string;
    status: RequestStatus;
    destination: string;
    employeeName: string;
    owner: Principal;
    submittedAt: bigint;
    tripStartDate: bigint;
    tripEndDate: bigint;
    hotelDetails: HotelDetails;
    transportMode: TransportMode;
    purpose: string;
    estimatedAmount: number;
}
export interface HotelDetails {
    hotelName: string;
    rentPerNight: number;
    contactNumber: string;
    currentLocation: string;
}
export interface AdvanceRequestInput {
    destination: string;
    employeeName: string;
    tripStartDate: bigint;
    tripEndDate: bigint;
    hotelDetails: HotelDetails;
    transportMode: TransportMode;
    purpose: string;
    estimatedAmount: number;
}
export interface RequestSummary {
    status: RequestStatus;
    count: bigint;
    totalAmount: number;
}
export interface UserProfile {
    name: string;
}
export enum RequestStatus {
    paid = "paid",
    pendingApproval = "pendingApproval",
    approved = "approved",
    inReview = "inReview"
}
export enum TransportMode {
    bus = "bus",
    cab = "cab",
    train = "train",
    other = "other",
    auto = "auto"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllRequests(): Promise<Array<AdvanceRequest>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyRequests(): Promise<Array<AdvanceRequest>>;
    getRequestsByEmployee(employeeName: string): Promise<Array<AdvanceRequest>>;
    getRequestsByStatus(status: RequestStatus): Promise<Array<AdvanceRequest>>;
    getSummaryStats(): Promise<Array<RequestSummary>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitAdvanceRequest(requestInput: AdvanceRequestInput): Promise<string>;
    updateRequestStatus(id: string, status: RequestStatus): Promise<void>;
}
