export type RoleId = "owner" | "manager" | "chef" | "accountant" | "customer";
export type PlanId = "core" | "complete";
export type LocationId = "banquet" | "gateway" | "convention" | "victoria";
export type LocationFilter = LocationId | "all";
export type SectionId = "full" | "a" | "b";
export type Slot = "morning" | "evening";
export type BookingStatus = "hold" | "confirmed" | "completed" | "cancelled";
export type ApprovalKind =
  | "discount"
  | "refund"
  | "contract-change"
  | "cancellation"
  | "cash-reconciliation";

export interface Location {
  id: LocationId;
  name: string;
  city: string;
  capacity: number;
  sections: { id: SectionId; label: string; capacity: number }[];
}

export interface User {
  id: string;
  name: string;
  role: RoleId;
  title: string;
  locations: LocationId[] | "all";
}

export interface Installment {
  id: string;
  label: string;
  amount: number;
  dueDate: string;
}

export interface Booking {
  id: string;
  code: string;
  locationId: LocationId;
  section: SectionId;
  date: string;
  slot: Slot;
  eventType: string;
  customer: string;
  phone: string;
  email: string;
  guests: number;
  guaranteedGuests: number;
  packageName: string;
  status: BookingStatus;
  holdExpiresAt?: string;
  subtotal: number;
  discount: number;
  contractSigned: boolean;
  signedAt?: string;
  signedBy?: string;
  guestsConfirmed: boolean;
  menuSubmitted: boolean;
  menu: string[];
  allergies: string[];
  chefNotes: string;
  managerId: string;
  ownerOverride: boolean;
  installments: Installment[];
}

export interface LedgerRow {
  id: string;
  bookingId: string;
  kind: "payment" | "reversal";
  method: "card" | "cash";
  amount: number;
  receiptNo: string;
  at: string;
  by: string;
  reverses?: string;
  reason?: string;
  handedToOwner?: boolean;
  reconciled?: boolean;
  installmentId?: string;
}

export interface Approval {
  id: string;
  kind: ApprovalKind;
  bookingId?: string;
  locationId: LocationId;
  requestedBy: string;
  reason: string;
  before: string;
  after: string;
  moneyImpact: number;
  amount?: number;
  guestsAfter?: number;
  status: "pending" | "approved" | "declined";
  createdAt: string;
  decidedAt?: string;
  decidedBy?: string;
  note?: string;
  managerId?: string;
}

export interface Message {
  id: string;
  channel: "email" | "sms";
  to: string;
  subject: string;
  sentAt: string;
  status: "sent" | "delivered" | "failed";
  bookingId?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: "Starter" | "Main" | "Bread & Rice" | "Dessert" | "Live Station";
  veg: boolean;
  allergens: string[];
}

export interface DemoState {
  role: RoleId;
  userId: string;
  locationId: LocationFilter;
  plan: PlanId;
  customerBookingId: string;
  bookings: Booking[];
  ledger: LedgerRow[];
  approvals: Approval[];
  messages: Message[];
  tables: SeatTable[];
  seatAssignments: Record<string, string>;
  addOns: string[];
  clockEvents: ClockEvent[];
}

export interface SeatTable {
  id: string;
  label: string;
  seats: number;
  shape: "round" | "rect";
  x: number;
  y: number;
}

export interface ClockEvent {
  id: string;
  userId: string;
  kind: "in" | "out";
  at: string;
}
