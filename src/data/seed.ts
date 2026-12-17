import { addDays, addHours, format, getDay, startOfDay, subDays } from "date-fns";
import type {
  Approval,
  Booking,
  DemoState,
  LedgerRow,
  Location,
  MenuItem,
  Message,
  SectionId,
  SeatTable,
  Slot,
  User,
} from "@/data/types";

/* All names, amounts and events below are fictional sample data. */

export const LOCATIONS: Location[] = [
  {
    id: "banquet",
    name: "Chandni Banquet Hall",
    city: "Toronto area",
    capacity: 250,
    sections: [
      { id: "full", label: "Full hall", capacity: 250 },
      { id: "a", label: "Hall A", capacity: 125 },
      { id: "b", label: "Hall B", capacity: 125 },
    ],
  },
  {
    id: "gateway",
    name: "Chandni Gateway & Convention",
    city: "Toronto area",
    capacity: 400,
    sections: [
      { id: "full", label: "Full hall", capacity: 400 },
      { id: "a", label: "Hall A", capacity: 200 },
      { id: "b", label: "Hall B", capacity: 200 },
    ],
  },
  {
    id: "convention",
    name: "Chandni Convention Centre",
    city: "Toronto area",
    capacity: 500,
    sections: [
      { id: "full", label: "Full hall", capacity: 500 },
      { id: "a", label: "Hall A", capacity: 250 },
      { id: "b", label: "Hall B", capacity: 250 },
    ],
  },
  {
    id: "victoria",
    name: "Chandni Victoria Convention Centre",
    city: "Toronto area",
    capacity: 300,
    sections: [{ id: "full", label: "Full hall", capacity: 300 }],
  },
];

export const USERS: User[] = [
  { id: "u-owner", name: "Jimmy", role: "owner", title: "Owner", locations: "all" },
  { id: "u-ravi", name: "Ravi", role: "manager", title: "Sales Manager", locations: ["banquet", "gateway"] },
  { id: "u-neha", name: "Neha", role: "manager", title: "Sales Manager", locations: ["convention", "victoria"] },
  { id: "u-chef", name: "Harpreet", role: "chef", title: "Executive Chef", locations: "all" },
  { id: "u-acct", name: "Sunil", role: "accountant", title: "Accountant", locations: "all" },
  { id: "u-customer", name: "Sarah", role: "customer", title: "Customer", locations: ["victoria"] },
];

export const MENU: MenuItem[] = [
  { id: "paneer-tikka", name: "Paneer Tikka", category: "Starter", veg: true, allergens: ["dairy"] },
  { id: "chicken-tikka", name: "Chicken Tikka", category: "Starter", veg: false, allergens: ["dairy"] },
  { id: "veg-samosa", name: "Vegetable Samosa", category: "Starter", veg: true, allergens: ["gluten"] },
  { id: "hara-bhara-kebab", name: "Hara Bhara Kebab", category: "Starter", veg: true, allergens: ["gluten"] },
  { id: "tandoori-prawns", name: "Tandoori Prawns", category: "Starter", veg: false, allergens: ["shellfish"] },
  { id: "crispy-corn", name: "Crispy Corn", category: "Starter", veg: true, allergens: ["gluten"] },
  { id: "lamb-seekh", name: "Lamb Seekh Kebab", category: "Starter", veg: false, allergens: [] },
  { id: "dahi-puri", name: "Dahi Puri", category: "Starter", veg: true, allergens: ["dairy", "gluten"] },
  { id: "mushroom-galouti", name: "Mushroom Galouti", category: "Starter", veg: true, allergens: ["dairy", "nuts"] },
  { id: "fish-amritsari", name: "Fish Amritsari", category: "Starter", veg: false, allergens: ["fish", "gluten"] },
  { id: "butter-chicken", name: "Butter Chicken", category: "Main", veg: false, allergens: ["dairy", "nuts"] },
  { id: "dal-makhani", name: "Dal Makhani", category: "Main", veg: true, allergens: ["dairy"] },
  { id: "paneer-butter-masala", name: "Paneer Butter Masala", category: "Main", veg: true, allergens: ["dairy", "nuts"] },
  { id: "lamb-rogan-josh", name: "Lamb Rogan Josh", category: "Main", veg: false, allergens: [] },
  { id: "chole", name: "Chole", category: "Main", veg: true, allergens: [] },
  { id: "malai-kofta", name: "Malai Kofta", category: "Main", veg: true, allergens: ["dairy", "nuts"] },
  { id: "veg-biryani", name: "Vegetable Biryani", category: "Main", veg: true, allergens: ["nuts"] },
  { id: "chicken-biryani", name: "Chicken Biryani", category: "Main", veg: false, allergens: [] },
  { id: "kadai-paneer", name: "Kadai Paneer", category: "Main", veg: true, allergens: ["dairy"] },
  { id: "fish-curry", name: "Fish Curry", category: "Main", veg: false, allergens: ["fish"] },
  { id: "aloo-gobi", name: "Aloo Gobi", category: "Main", veg: true, allergens: [] },
  { id: "rajma", name: "Rajma", category: "Main", veg: true, allergens: [] },
  { id: "garlic-naan", name: "Garlic Naan", category: "Bread & Rice", veg: true, allergens: ["gluten", "dairy"] },
  { id: "tandoori-roti", name: "Tandoori Roti", category: "Bread & Rice", veg: true, allergens: ["gluten"] },
  { id: "jeera-rice", name: "Jeera Rice", category: "Bread & Rice", veg: true, allergens: [] },
  { id: "veg-pulao", name: "Vegetable Pulao", category: "Bread & Rice", veg: true, allergens: [] },
  { id: "laccha-paratha", name: "Laccha Paratha", category: "Bread & Rice", veg: true, allergens: ["gluten", "dairy"] },
  { id: "kulcha", name: "Amritsari Kulcha", category: "Bread & Rice", veg: true, allergens: ["gluten", "dairy"] },
  { id: "gulab-jamun", name: "Gulab Jamun", category: "Dessert", veg: true, allergens: ["dairy", "gluten"] },
  { id: "rasmalai", name: "Rasmalai", category: "Dessert", veg: true, allergens: ["dairy", "nuts"] },
  { id: "kulfi", name: "Pistachio Kulfi", category: "Dessert", veg: true, allergens: ["dairy", "nuts"] },
  { id: "gajar-halwa", name: "Gajar Halwa", category: "Dessert", veg: true, allergens: ["dairy", "nuts"] },
  { id: "jalebi", name: "Jalebi", category: "Dessert", veg: true, allergens: ["gluten"] },
  { id: "chaat-station", name: "Chaat Live Station", category: "Live Station", veg: true, allergens: ["gluten", "dairy"] },
  { id: "dosa-station", name: "Dosa Live Station", category: "Live Station", veg: true, allergens: [] },
  { id: "tandoor-station", name: "Tandoor Live Station", category: "Live Station", veg: false, allergens: ["dairy"] },
];

const WEEKEND_MENU = ["paneer-tikka", "butter-chicken", "dal-makhani", "jeera-rice", "garlic-naan", "gulab-jamun"];
const WEEKEND_MENU_NONVEG = ["chicken-tikka", "butter-chicken", "lamb-rogan-josh", "jeera-rice", "garlic-naan", "rasmalai"];

interface Spec {
  code: string;
  loc: Booking["locationId"];
  section?: SectionId;
  slot?: Slot;
  offset: number; // days from the coming Saturday (negative = past)
  dayOffset?: number; // extra days added to the coming Saturday (Sunday = 1)
  type: string;
  customer: string;
  guests: number;
  subtotal: number;
  status?: Booking["status"];
  holdHours?: number;
  paid?: number;
  manager: "u-ravi" | "u-neha";
  menu?: string[];
  allergies?: string[];
  notes?: string;
  overdue?: boolean;
  menuSubmitted?: boolean;
  guestsConfirmed?: boolean;
  signed?: boolean;
  pkg?: string;
}

const SPECS: Spec[] = [
  { code: "CH-2401", loc: "gateway", offset: 0, type: "Wedding", customer: "Meera & Kabir Shah", guests: 400, subtotal: 38500, paid: 1, manager: "u-ravi", menu: WEEKEND_MENU, allergies: ["Nut allergy (2 guests)"], notes: "Baraat at 7:30pm. Ring the bell at 9.", pkg: "Royal Gold" },
  { code: "CH-2402", loc: "victoria", offset: 0, type: "Wedding", customer: "Anita & Dev Patel", guests: 300, subtotal: 19800, paid: 2, manager: "u-neha", menu: WEEKEND_MENU_NONVEG, menuSubmitted: true, guestsConfirmed: true, pkg: "Classic" },
  { code: "CH-2403", loc: "banquet", offset: 0, type: "Corporate dinner", customer: "Northline Logistics", guests: 250, subtotal: 12400, paid: 0, overdue: true, manager: "u-ravi", menu: WEEKEND_MENU, guestsConfirmed: true, pkg: "Corporate Plated" },
  { code: "CH-2404", loc: "convention", section: "a", offset: 0, type: "Reception", customer: "Sharma Family", guests: 150, subtotal: 9200, paid: 1, manager: "u-neha", menu: WEEKEND_MENU_NONVEG, pkg: "Reception Buffet" },
  { code: "CH-2405", loc: "banquet", offset: 0, dayOffset: 1, slot: "morning", type: "Birthday", customer: "Harjeet Singh (60th)", guests: 80, subtotal: 4200, status: "hold", holdHours: 20, manager: "u-ravi", menu: WEEKEND_MENU_NONVEG, pkg: "Celebration" },
  { code: "CH-2406", loc: "gateway", section: "a", offset: 0, type: "Engagement", customer: "Rao Family", guests: 180, subtotal: 7600, status: "hold", holdHours: -3, manager: "u-ravi", pkg: "Celebration" },
  { code: "CH-2407", loc: "victoria", offset: 7, type: "Wedding", customer: "Simran & Jay Dhaliwal", guests: 280, subtotal: 17600, paid: 1, manager: "u-neha", signed: true, pkg: "Classic" },
  { code: "CH-2408", loc: "gateway", offset: 7, type: "Wedding", customer: "Olivia & Marco Bianchi", guests: 350, subtotal: 31000, paid: 1, manager: "u-ravi", pkg: "Royal Gold" },
  { code: "CH-2409", loc: "gateway", section: "a", offset: 7, type: "Birthday", customer: "Kaur Family (50th)", guests: 120, subtotal: 6800, status: "hold", holdHours: 72, manager: "u-ravi", pkg: "Celebration" },
  { code: "CH-2410", loc: "convention", section: "a", offset: 14, type: "Corporate dinner", customer: "Maple Insurance AGM", guests: 200, subtotal: 15800, paid: 2, manager: "u-neha", pkg: "Corporate Plated" },
  { code: "CH-2411", loc: "convention", section: "b", offset: 14, type: "Engagement", customer: "Ahuja & Rao", guests: 200, subtotal: 11200, paid: 1, manager: "u-neha", pkg: "Classic" },
  { code: "CH-2412", loc: "banquet", offset: 21, type: "Wedding", customer: "Riya & Nikhil Verma", guests: 240, subtotal: 33500, paid: 1, manager: "u-ravi", pkg: "Royal Gold" },
  { code: "CH-2413", loc: "victoria", offset: 21, type: "Wedding", customer: "Sarah & Arjun Mehta", guests: 220, subtotal: 24000, paid: 1, manager: "u-neha", pkg: "Classic", menuSubmitted: false, guestsConfirmed: false },
  { code: "CH-2414", loc: "banquet", section: "a", offset: 28, slot: "morning", type: "Corporate dinner", customer: "Brightpath Realty Awards", guests: 110, subtotal: 9800, paid: 0, manager: "u-ravi", pkg: "Corporate Plated" },
  { code: "CH-2415", loc: "convention", offset: 28, type: "Wedding", customer: "Gill & Brar", guests: 480, subtotal: 42000, paid: 1, manager: "u-neha", pkg: "Royal Gold" },
  { code: "CH-2416", loc: "gateway", offset: 35, type: "Reception", customer: "Dhillon Family", guests: 300, subtotal: 18500, status: "hold", holdHours: 120, manager: "u-ravi", pkg: "Reception Buffet" },
  { code: "CH-2417", loc: "victoria", offset: 35, slot: "morning", type: "Birthday", customer: "Baljit (40th)", guests: 120, subtotal: 5200, paid: 1, manager: "u-neha", pkg: "Celebration" },
  { code: "CH-2418", loc: "banquet", offset: 42, type: "Wedding", customer: "Parveen & Imran", guests: 260, subtotal: 29800, paid: 1, manager: "u-ravi", pkg: "Royal Gold" },
  { code: "CH-2419", loc: "convention", section: "a", offset: -7, type: "Corporate dinner", customer: "Quarry Dental Gala", guests: 150, subtotal: 9000, paid: 3, status: "completed", manager: "u-neha", pkg: "Corporate Plated" },
  { code: "CH-2420", loc: "gateway", offset: -14, type: "Wedding", customer: "Chopra & Mehra", guests: 380, subtotal: 34000, paid: 3, status: "completed", manager: "u-ravi", pkg: "Royal Gold" },
  { code: "CH-2421", loc: "banquet", offset: -7, type: "Reception", customer: "Khanna Family", guests: 200, subtotal: 14500, paid: 3, status: "completed", manager: "u-ravi", pkg: "Reception Buffet" },
  { code: "CH-2422", loc: "victoria", offset: 49, type: "Wedding", customer: "Bhatia & Sethi", guests: 290, subtotal: 26000, status: "hold", holdHours: 26, manager: "u-neha", pkg: "Classic" },
  { code: "CH-2423", loc: "convention", section: "b", offset: 7, dayOffset: 1, type: "Birthday", customer: "Nanda (25th)", guests: 140, subtotal: 6200, paid: 1, manager: "u-neha", pkg: "Celebration" },
  { code: "CH-2424", loc: "gateway", section: "b", offset: 21, slot: "morning", type: "Corporate dinner", customer: "Sunrise Credit Union", guests: 160, subtotal: 8600, paid: 2, manager: "u-ravi", pkg: "Corporate Plated" },
  { code: "CH-2425", loc: "banquet", offset: 14, type: "Anniversary", customer: "Mehta Anniversary", guests: 120, subtotal: 5600, paid: 1, manager: "u-ravi", pkg: "Celebration" },
  { code: "CH-2426", loc: "convention", offset: 56, type: "Wedding", customer: "Kohli & Bains", guests: 450, subtotal: 39500, status: "hold", holdHours: 144, manager: "u-neha", pkg: "Royal Gold" },
  { code: "CH-2427", loc: "victoria", offset: 14, slot: "morning", type: "Corporate dinner", customer: "Lakeview Dental Holiday", guests: 180, subtotal: 11000, paid: 1, manager: "u-neha", pkg: "Corporate Plated" },
];

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/* 22 round tables of 10 seats (220 seats) for the customer's wedding, laid out on a 6 x 4 grid. */
function defaultTables(): SeatTable[] {
  return Array.from({ length: 22 }, (_, i) => ({
    id: `t-${i + 1}`,
    label: `Table ${i + 1}`,
    seats: 10,
    shape: "round" as const,
    x: 40 + (i % 6) * 150,
    y: 40 + Math.floor(i / 6) * 120,
  }));
}

function iso(d: Date) {
  return format(d, "yyyy-MM-dd");
}

export function totalWithHst(subtotal: number, discount = 0) {
  return round2((subtotal - discount) * 1.13);
}

function coming(now: Date) {
  const day = getDay(now);
  return startOfDay(addDays(now, ((6 - day + 7) % 7) || 7));
}

export function buildSeed(now: Date = new Date()): DemoState {
  const sat = coming(now);
  let ledgerSeq = 0;
  const receipt = () => `RC-${String(4100 + ++ledgerSeq)}`;
  const ledger: LedgerRow[] = [];

  const bookings: Booking[] = SPECS.map((s, i) => {
    const date = addDays(sat, s.offset + (s.dayOffset ?? 0));
    const eventDate = date;
    const total = totalWithHst(s.subtotal);
    const dep = round2(total * 0.3);
    const second = round2(total * 0.4);
    const finalAmt = round2(total - dep - second);
    const dueFirst = s.overdue ? subDays(now, 5) : addDays(now, 0);
    const installments = [
      { id: `${s.code}-1`, label: "Deposit", amount: dep, dueDate: iso(dueFirst) },
      { id: `${s.code}-2`, label: "Second payment", amount: second, dueDate: iso(addDays(eventDate, -60)) },
      { id: `${s.code}-3`, label: "Final balance", amount: finalAmt, dueDate: iso(addDays(eventDate, -14)) },
    ];
    const status: Booking["status"] = s.status ?? (s.offset < 0 ? "completed" : "confirmed");
    const signed = status === "confirmed" || status === "completed" || !!s.signed;
    const paid = s.paid ?? 0;
    for (let k = 0; k < paid; k++) {
      ledger.push({
        id: `L-${ledger.length + 1}`,
        bookingId: `bk-${i + 1}`,
        kind: "payment",
        method: "card",
        amount: installments[k].amount,
        receiptNo: receipt(),
        at: iso(subDays(now, 20 - k)),
        by: "u-owner",
      });
    }
    return {
      id: `bk-${i + 1}`,
      code: s.code,
      locationId: s.loc,
      section: s.section ?? "full",
      date: iso(date),
      slot: s.slot ?? "evening",
      eventType: s.type,
      customer: s.customer,
      phone: "(416) 555-01" + String(10 + i).padStart(2, "0"),
      email: `client${i + 1}@example.com`,
      guests: s.guests,
      guaranteedGuests: Math.round(s.guests * 0.95),
      packageName: s.pkg ?? "Classic",
      status,
      holdExpiresAt: s.holdHours !== undefined ? addHours(now, s.holdHours).toISOString() : undefined,
      subtotal: s.subtotal,
      discount: 0,
      contractSigned: signed,
      signedAt: signed ? iso(subDays(now, 9)) : undefined,
      signedBy: signed ? s.customer : undefined,
      guestsConfirmed: s.guestsConfirmed ?? status === "completed",
      menuSubmitted: s.menuSubmitted ?? status === "completed",
      menu: s.menu ?? ["paneer-tikka", "dal-makhani", "chole", "jeera-rice", "garlic-naan", "gulab-jamun"],
      allergies: s.allergies ?? [],
      chefNotes: s.notes ?? "",
      managerId: s.manager,
      ownerOverride: false,
      installments,
    };
  });

  // Cash the managers collected on account (Ravi's banquet and gateway events).
  const cashRows: LedgerRow[] = [
    { id: "L-cash-1", bookingId: "bk-12", kind: "payment", method: "cash", amount: 1700, receiptNo: receipt(), at: iso(subDays(now, 2)), by: "u-ravi", handedToOwner: true },
    { id: "L-cash-2", bookingId: "bk-12", kind: "payment", method: "cash", amount: 1300, receiptNo: receipt(), at: iso(subDays(now, 2)), by: "u-ravi", handedToOwner: true },
    { id: "L-cash-3", bookingId: "bk-1", kind: "payment", method: "cash", amount: 400, receiptNo: receipt(), at: iso(subDays(now, 1)), by: "u-ravi", handedToOwner: false },
  ];
  ledger.push(...cashRows);

  const sa = (d: number) => iso(addDays(now, d));
  const approvals: Approval[] = [
    {
      id: "ap-1", kind: "discount", bookingId: "bk-1", locationId: "gateway", requestedBy: "Ravi", managerId: "u-ravi",
      reason: "Long-standing family client. Asked for a $2,500 discount to match another quote.",
      before: `$${totalWithHst(38500).toLocaleString("en-CA")} with HST`, after: `$${totalWithHst(36000).toLocaleString("en-CA")} with HST`,
      moneyImpact: round2(-2500 * 1.13), amount: 2500, status: "pending", createdAt: sa(-1),
    },
    {
      id: "ap-2", kind: "refund", bookingId: "bk-2", locationId: "victoria", requestedBy: "Neha", managerId: "u-neha",
      reason: "Florist cancelled the decor package. Client asked for the decor deposit back.",
      before: `Paid to date $${round2(totalWithHst(19800) * 0.3 + totalWithHst(19800) * 0.4).toLocaleString("en-CA")}`,
      after: "Refund $1,500 to the card on file", moneyImpact: -1500, amount: 1500, status: "pending", createdAt: sa(-2),
    },
    {
      id: "ap-3", kind: "contract-change", bookingId: "bk-2", locationId: "victoria", requestedBy: "Neha", managerId: "u-neha",
      reason: "Family added 20 guests and a live chaat station.",
      before: "300 guests, no live stations", after: "320 guests, Chaat Live Station", moneyImpact: round2(2020 * 1.13),
      amount: 2020, guestsAfter: 320, status: "pending", createdAt: sa(-1),
    },
    {
      id: "ap-4", kind: "cancellation", bookingId: "bk-25", locationId: "banquet", requestedBy: "Ravi", managerId: "u-ravi",
      reason: "Client moved the anniversary to next year. Deposit is kept under the contract terms.",
      before: "Event on the calendar", after: "Event cancelled, deposit kept", moneyImpact: 0, status: "pending", createdAt: sa(0),
    },
    {
      id: "ap-5", kind: "cash-reconciliation", locationId: "banquet", requestedBy: "Ravi", managerId: "u-ravi",
      reason: "Cash for the week, submitted to the owner.",
      before: "Cash collected $3,400", after: "Cash submitted $3,000", moneyImpact: -400, amount: 3400, status: "pending", createdAt: sa(0),
    },
  ];

  const messages: Message[] = [
    { id: "m-1", channel: "email", to: "client1@example.com", subject: "Your booking is confirmed (CH-2401)", sentAt: sa(-9), status: "delivered", bookingId: "bk-1" },
    { id: "m-2", channel: "sms", to: "(416) 555-0110", subject: "Deposit received. Thank you.", sentAt: sa(-8), status: "delivered", bookingId: "bk-1" },
    { id: "m-3", channel: "email", to: "client3@example.com", subject: "Payment reminder: deposit overdue (CH-2403)", sentAt: sa(-1), status: "sent", bookingId: "bk-3" },
    { id: "m-4", channel: "sms", to: "(416) 555-0112", subject: "Overdue: please pay your deposit today", sentAt: sa(-1), status: "failed", bookingId: "bk-3" },
    { id: "m-5", channel: "email", to: "client13@example.com", subject: "Your contract is ready to sign", sentAt: sa(-2), status: "delivered", bookingId: "bk-13" },
  ];

  return {
    role: "owner",
    userId: "u-owner",
    locationId: "all",
    plan: "core",
    customerBookingId: "bk-13",
    bookings,
    ledger,
    approvals,
    messages,
    tables: defaultTables(),
    seatAssignments: {},
    addOns: [],

    clockEvents: [],
  };
}
