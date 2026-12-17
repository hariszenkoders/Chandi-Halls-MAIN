"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { buildSeed, USERS } from "@/data/seed";
import type { Approval, Booking, DemoState, LedgerRow, LocationFilter, Message, PlanId, RoleId } from "@/data/types";
import { bookingTotal, HST_RATE, scheduleStatus } from "@/lib/rules";

const STORAGE_KEY = "chandni-halls-demo-v1";

export const ADD_ONS = [
  { id: "extra-guests", name: "Extra guests (20)", price: 1320, approval: false },
  { id: "extra-tables", name: "Two extra tables", price: 240, approval: true },
  { id: "live-station", name: "Live chaat station", price: 700, approval: true },
  { id: "dessert-station", name: "Dessert station", price: 520, approval: false },
  { id: "premium-bar", name: "Premium bar package", price: 1800, approval: true },
  { id: "decor", name: "Stage decor upgrade", price: 950, approval: false },
  { id: "photography", name: "Photography hour", price: 400, approval: false },
] as const;

export const DEFAULT_USER: Record<RoleId, string> = {
  owner: "u-owner",
  manager: "u-ravi",
  chef: "u-chef",
  accountant: "u-acct",
  customer: "u-customer",
};

interface Actions {
  setRole: (role: RoleId) => void;
  setUser: (userId: string) => void;
  setLocation: (loc: LocationFilter) => void;
  setPlan: (plan: PlanId) => void;
  resetDemo: () => void;
  createBooking: (input: Omit<Booking, "id" | "code" | "installments" | "contractSigned" | "guestsConfirmed" | "menuSubmitted" | "ownerOverride" | "discount" | "guaranteedGuests" | "status"> & { status?: Booking["status"] }) => string;
  signContract: (bookingId: string, signedBy: string) => void;
  requestContractChange: (bookingId: string, note: string, after: string) => void;
  payNext: (bookingId: string, method: "card" | "cash") => string | null;
  recordCash: (bookingId: string, amount: number) => string;
  handOverCash: (managerId: string) => void;
  reverseRow: (rowId: string, reason: string) => void;
  saveMenuDraft: (bookingId: string, dishes: string[]) => void;
  submitMenu: (bookingId: string, dishes: string[]) => void;
  confirmGuests: (bookingId: string, guests: number) => void;
  requestDiscount: (bookingId: string, amount: number, reason: string) => void;
  requestCancellation: (bookingId: string, reason: string) => void;
  decideApproval: (id: string, decision: "approved" | "declined", note?: string) => void;
  toggleOwnerOverride: (bookingId: string) => void;
  toggleAddOn: (id: string) => void;
  seatGuest: (guestId: string, tableId: string | null) => boolean;
  moveTable: (tableId: string, x: number, y: number) => void;
  punch: (userId: string, kind: "in" | "out") => void;
  logMessage: (m: Omit<Message, "id" | "sentAt">) => void;
}

export type DemoStore = DemoState & Actions;

const nowIso = () => new Date().toISOString();
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

const receiptNo = (ledger: LedgerRow[]) => `RC-${4100 + ledger.length + 1}`;

export const useDemo = create<DemoStore>()(
  persist(
    (set, get) => {
      const patchBooking = (id: string, fn: (b: Booking) => Booking) =>
        set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? fn(b) : b)) }));

      const pushMessage = (m: Omit<Message, "id" | "sentAt">) =>
        set((s) => ({ messages: [{ ...m, id: uid("m"), sentAt: nowIso() }, ...s.messages] }));

      const pushApproval = (a: Omit<Approval, "id" | "createdAt" | "status">) =>
        set((s) => ({ approvals: [{ ...a, id: uid("ap"), status: "pending", createdAt: nowIso() }, ...s.approvals] }));

      return {
        ...buildSeed(),

        setRole: (role) => set({ role, userId: DEFAULT_USER[role], locationId: "all" }),
        setUser: (userId) => {
          const u = USERS.find((x) => x.id === userId);
          if (u) set({ userId, role: u.role, locationId: "all" });
        },
        setLocation: (locationId) => set({ locationId }),
        setPlan: (plan) => set({ plan }),
        resetDemo: () => set({ ...buildSeed(), role: get().role, userId: get().userId, plan: get().plan }),

        createBooking: (input) => {
          const id = uid("bk");
          const count = get().bookings.length + 1;
          const total = bookingTotal({ ...input, discount: 0 } as Booking);
          const dep = Math.round(total * 0.3 * 100) / 100;
          const second = Math.round(total * 0.4 * 100) / 100;
          const bk: Booking = {
            ...input,
            id,
            code: `CH-${2400 + count}`,
            status: input.status ?? "hold",
            discount: 0,
            contractSigned: false,
            guestsConfirmed: false,
            menuSubmitted: false,
            ownerOverride: false,
            guaranteedGuests: Math.round(input.guests * 0.95),
            installments: [
              { id: `${id}-1`, label: "Deposit", amount: dep, dueDate: new Date().toISOString().slice(0, 10) },
              { id: `${id}-2`, label: "Second payment", amount: second, dueDate: input.date },
              { id: `${id}-3`, label: "Final balance", amount: Math.round((total - dep - second) * 100) / 100, dueDate: input.date },
            ],
          };
          set((s) => ({ bookings: [bk, ...s.bookings], customerBookingId: id }));
          pushMessage({ channel: "email", to: input.email, subject: `Your contract is ready to sign (${bk.code})`, status: "delivered", bookingId: id });
          return id;
        },

        signContract: (bookingId, signedBy) => {
          patchBooking(bookingId, (b) => ({
            ...b,
            contractSigned: true,
            signedAt: nowIso(),
            signedBy,
            status: b.status === "hold" ? "confirmed" : b.status,
            holdExpiresAt: undefined,
          }));
          pushMessage({ channel: "email", to: "owner@example.com", subject: "Contract signed", status: "delivered", bookingId });
        },

        requestContractChange: (bookingId, note, after) => {
          const b = get().bookings.find((x) => x.id === bookingId);
          if (!b) return;
          pushApproval({
            kind: "contract-change",
            bookingId,
            locationId: b.locationId,
            requestedBy: "Customer",
            reason: note,
            before: "Signed contract",
            after,
            moneyImpact: 0,
          });
        },

        payNext: (bookingId, method) => {
          const s = get();
          const b = s.bookings.find((x) => x.id === bookingId);
          if (!b) return null;
          const next = scheduleStatus(b, s.ledger, new Date()).find((x) => x.state !== "paid");
          if (!next) return null;
          const amount = Math.round((next.amount - next.paid) * 100) / 100;
          const rc = receiptNo(s.ledger);
          const row: LedgerRow = {
            id: uid("L"),
            bookingId,
            kind: "payment",
            method,
            amount,
            receiptNo: rc,
            at: nowIso().slice(0, 10),
            by: s.userId,
          };
          set({ ledger: [row, ...s.ledger] });
          pushMessage({ channel: "sms", to: b.phone, subject: `Receipt ${rc}: ${next.label} received`, status: "delivered", bookingId });
          return rc;
        },

        recordCash: (bookingId, amount) => {
          const s = get();
          const rc = receiptNo(s.ledger);
          const row: LedgerRow = {
            id: uid("L"),
            bookingId,
            kind: "payment",
            method: "cash",
            amount,
            receiptNo: rc,
            at: nowIso().slice(0, 10),
            by: s.userId,
            handedToOwner: false,
          };
          set({ ledger: [row, ...s.ledger] });
          return rc;
        },

        handOverCash: (managerId) =>
          set((s) => ({
            ledger: s.ledger.map((r) => (r.by === managerId && r.method === "cash" && !r.handedToOwner ? { ...r, handedToOwner: true } : r)),
          })),

        reverseRow: (rowId, reason) => {
          const s = get();
          const row = s.ledger.find((r) => r.id === rowId);
          if (!row || row.kind === "reversal" || s.ledger.some((r) => r.reverses === rowId)) return;
          const rev: LedgerRow = {
            id: uid("L"),
            bookingId: row.bookingId,
            kind: "reversal",
            method: row.method,
            amount: -row.amount,
            receiptNo: receiptNo(s.ledger),
            at: nowIso().slice(0, 10),
            by: s.userId,
            reverses: rowId,
            reason,
          };
          set({ ledger: [rev, ...s.ledger] });
        },

        saveMenuDraft: (bookingId, dishes) => patchBooking(bookingId, (b) => ({ ...b, menu: dishes })),

        submitMenu: (bookingId, dishes) =>
          patchBooking(bookingId, (b) => ({ ...b, menu: dishes, menuSubmitted: true })),

        confirmGuests: (bookingId, guests) =>
          patchBooking(bookingId, (b) => ({ ...b, guests, guaranteedGuests: Math.round(guests * 0.95), guestsConfirmed: true })),

        requestDiscount: (bookingId, amount, reason) => {
          const b = get().bookings.find((x) => x.id === bookingId);
          if (!b) return;
          const before = bookingTotal(b);
          const after = Math.round((b.subtotal - b.discount - amount) * (1 + HST_RATE) * 100) / 100;
          pushApproval({
            kind: "discount",
            bookingId,
            locationId: b.locationId,
            requestedBy: USERS.find((u) => u.id === get().userId)?.name ?? "Manager",
            managerId: b.managerId,
            reason,
            before: `$${before.toLocaleString("en-CA")} with HST`,
            after: `$${after.toLocaleString("en-CA")} with HST`,
            moneyImpact: Math.round((after - before) * 100) / 100,
            amount,
          });
        },

        requestCancellation: (bookingId, reason) => {
          const b = get().bookings.find((x) => x.id === bookingId);
          if (!b) return;
          pushApproval({
            kind: "cancellation",
            bookingId,
            locationId: b.locationId,
            requestedBy: USERS.find((u) => u.id === get().userId)?.name ?? "Manager",
            managerId: b.managerId,
            reason,
            before: "Event on the calendar",
            after: "Event cancelled",
            moneyImpact: 0,
          });
        },

        decideApproval: (id, decision, note) => {
          const s = get();
          const a = s.approvals.find((x) => x.id === id);
          if (!a || a.status !== "pending") return;
          const decidedAt = nowIso();
          const decidedBy = USERS.find((u) => u.id === s.userId)?.name ?? "Owner";
          let next = { ...s };
          if (decision === "approved" && a.bookingId) {
            const bid = a.bookingId;
            if (a.kind === "discount") {
              patchBooking(bid, (b) => ({ ...b, discount: b.discount + (a.amount ?? 0) }));
            }
            if (a.kind === "contract-change") {
              patchBooking(bid, (b) => ({
                ...b,
                subtotal: b.subtotal + (a.amount ?? 0),
                guests: a.guestsAfter ?? b.guests,
                guaranteedGuests: Math.round((a.guestsAfter ?? b.guests) * 0.95),
                contractSigned: true,
              }));
            }
            if (a.kind === "cancellation") {
              patchBooking(bid, (b) => ({ ...b, status: "cancelled" }));
            }
            if (a.kind === "refund") {
              const row: LedgerRow = {
                id: uid("L"),
                bookingId: bid,
                kind: "reversal",
                method: "card",
                amount: -(a.amount ?? 0),
                receiptNo: receiptNo(s.ledger),
                at: decidedAt.slice(0, 10),
                by: s.userId,
                reason: `Refund approved: ${a.reason}`,
              };
              next = { ...next, ledger: [row, ...s.ledger] };
            }
          }
          if (decision === "approved" && a.kind === "cash-reconciliation" && a.managerId) {
            const mgr = a.managerId;
            next = { ...next, ledger: next.ledger.map((r) => (r.by === mgr && r.method === "cash" ? { ...r, reconciled: true } : r)) };
          }
          const approvals = s.approvals.map((x) =>
            x.id === id ? { ...x, status: decision, decidedAt, decidedBy, note } : x,
          );
          set({ ledger: next.ledger, approvals });
          pushMessage({
            channel: "email",
            to: "managers@example.com",
            subject: `${decision === "approved" ? "Approved" : "Declined"}: ${a.kind.replace("-", " ")}`,
            status: "delivered",
            bookingId: a.bookingId,
          });
        },

        toggleOwnerOverride: (bookingId) =>
          patchBooking(bookingId, (b) => ({ ...b, ownerOverride: !b.ownerOverride })),

        toggleAddOn: (id) =>
          set((s) => ({ addOns: s.addOns.includes(id) ? s.addOns.filter((x) => x !== id) : [...s.addOns, id] })),

        seatGuest: (guestId, tableId) => {
          const s = get();
          if (tableId) {
            const table = s.tables.find((t) => t.id === tableId);
            if (!table) return false;
            const taken = Object.values(s.seatAssignments).filter((t) => t === tableId).length;
            if (taken >= table.seats && s.seatAssignments[guestId] !== tableId) return false;
          }
          const seatAssignments = { ...s.seatAssignments };
          if (tableId) seatAssignments[guestId] = tableId;
          else delete seatAssignments[guestId];
          set({ seatAssignments });
          return true;
        },

        moveTable: (tableId, x, y) =>
          set((s) => ({ tables: s.tables.map((t) => (t.id === tableId ? { ...t, x, y } : t)) })),

        punch: (userId, kind) =>
          set((s) => ({
            clockEvents: [{ id: uid("c"), userId, kind, at: nowIso() }, ...s.clockEvents],
          })),

        logMessage: (m) => pushMessage(m),
      };
    },
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
