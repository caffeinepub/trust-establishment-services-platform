import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UserProfile {
    name: string;
    createdAt: bigint;
    email: string;
    address: string;
    phone: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface EducationalContent {
    id: string;
    title: string;
    file: ExternalBlob;
    createdAt: bigint;
    type: Variant_video_ebook;
    description: string;
    category: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ClientProgress {
    id: string;
    status: string;
    user: Principal;
    lastUpdated: bigint;
    milestones: Array<string>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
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
export interface Consultation {
    id: string;
    status: Variant_scheduled_cancelled_completed;
    paymentSessionId?: string;
    scheduledTime: bigint;
    createdAt: bigint;
    type: Variant_free_paid;
    user: Principal;
}
export interface Testimonial {
    id: string;
    content: string;
    createdAt: bigint;
    user: Principal;
    rating: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_free_paid {
    free = "free",
    paid = "paid"
}
export enum Variant_scheduled_cancelled_completed {
    scheduled = "scheduled",
    cancelled = "cancelled",
    completed = "completed"
}
export enum Variant_video_ebook {
    video = "video",
    ebook = "ebook"
}
export interface backendInterface {
    addEducationalContent(content: EducationalContent): Promise<void>;
    addTestimonial(testimonial: Testimonial): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookConsultation(consultation: Consultation): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteEducationalContent(id: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getClientProgress(user: Principal): Promise<Array<ClientProgress>>;
    getConsultations(): Promise<Array<Consultation>>;
    getCurrentTime(): Promise<bigint>;
    getEducationalContent(): Promise<Array<EducationalContent>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getTestimonials(): Promise<Array<Testimonial>>;
    getUserConsultations(user: Principal): Promise<Array<Consultation>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateClientProgress(progress: ClientProgress): Promise<void>;
    updateConsultationStatus(id: string, status: Variant_scheduled_cancelled_completed): Promise<void>;
}
