"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { addHours, format, parseISO, startOfDay } from "date-fns";
import { z } from "zod";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { LOCATIONS, USERS } from "@/data/seed";
import type { LocationId, SectionId, Slot } from "@/data/types";
import { useDemo } from "@/lib/store";
import { useToast } from "@/components/toaster";
import { PageHeader } from "@/components/ui";
import { findConflicts, HST_RATE, money, moneyExact } from "@/lib/rules";
import { useScope } from "@/lib/scope";

const PACKAGES: Record<string, number> = {
  Classic: 65,
  "Royal Gold": 95,
  Celebration: 55,
  "Corporate Plated": 70,
  "Reception Buffet": 58,
};
const HALL_FEE = 1500;
const EVENT_TYPES = ["Wedding", "Reception", "Engagement", "Birthday", "Corporate dinner", "Anniversary"];

const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter the customer's name."),
  phone: z.string().trim().min(7, "Enter a phone number."),
  email: z.string().trim().email("Enter a valid email address."),
});

const eventSchema = z.object({
  eventType: z.string().min(1),
  date: z.string().min(1, "Pick a date."),
  slot: z.enum(["morning", "evening"]),
  guests: z.number().int().min(1, "At least 1 guest."),
  packageName: z.string().min(1),
});

function NewBookingInner() {
  const router = useRouter();
  const params = useSearchParams();
  const s = useScope();
  const add = useDemo((st) => st.createBooking);
  const showToast = useToast((st) => st.show);
  const user = USERS.find((u) => u.id === s.userId);
  const myLocations = LOCATIONS.filter((l) => user?.locations === "all" || (user?.locations ?? []).includes(l.id));

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const initLoc = (params.get("loc") as LocationId) ?? (s.locationId !== "all" ? s.locationId : myLocations[0]?.id ?? "banquet");
  const [locId, setLocId] = useState<LocationId>(initLoc);
  const [section, setSection] = useState<SectionId>((params.get("section") as SectionId) ?? "full");
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [date, setDate] = useState(params.get("date") ?? format(new Date(), "yyyy-MM-dd"));
  const [slot, setSlot] = useState<Slot>((params.get("slot") as Slot) ?? "evening");
  const [guests, setGuests] = useState(150);
  const [packageName, setPackageName] = useState("Classic");

  const loc = LOCATIONS.find((l) => l.id === locId) ?? LOCATIONS[0];
  const sectionInfo = loc.sections.find((x) => x.id === section) ?? loc.sections[0];
  const now = new Date();
  const conflicts = date ? findConflicts(s.bookings, { locationId: locId, date, slot, section }, now) : [];
  const subtotal = HALL_FEE + guests * (PACKAGES[packageName] ?? 0);
  const hst = Math.round(subtotal * HST_RATE * 100) / 100;
  const total = subtotal + hst;
  const dep = Math.round(total * 0.3 * 100) / 100;
  const second = Math.round(total * 0.4 * 100) / 100;
  const finalPay = Math.round((total - dep - second) * 100) / 100;

  const next = () => {
    if (step === 1) {
      const r = customerSchema.safeParse(customer);
      if (!r.success) {
        setErrors(Object.fromEntries(r.error.issues.map((i) => [i.path[0] as string, i.message])));
        return;
      }
    }
    if (step === 2) {
      const r = eventSchema.safeParse({ eventType, date, slot, guests, packageName });
      const e: Record<string, string> = {};
      if (!r.success) r.error.issues.forEach((i) => (e[i.path[0] as string] = i.message));
      if (guests > sectionInfo.capacity) e.guests = `${sectionInfo.label} holds ${sectionInfo.capacity} guests.`;
      if (date && startOfDay(parseISO(date)) < startOfDay(now)) e.date = "That date has passed.";
      if (conflicts.length > 0) e.conflict = "This hall is already taken at that time.";
      if (Object.keys(e).length) {
        setErrors(e);
        return;
      }
    }
    setErrors({});
    setStep((step + 1) as 1 | 2 | 3);
  };

  return (
    <VStack gap={6}>
      <PageHeader title="New booking" subtitle="Three steps. The contract is sent at the end." />
      <ol aria-label="Steps" style={{ display: "flex", gap: 8, listStyle: "none", padding: 0, margin: 0, flexWrap: "wrap" }}>
        {["Customer", "Event", "Review and send"].map((label, i) => {
          const n = (i + 1) as 1 | 2 | 3;
          const active = step === n;
          return (
            <li key={label} aria-current={active ? "step" : undefined} style={{ minHeight: 44, display: "flex", alignItems: "center", gap: 8, padding: "0 14px", borderRadius: 999, border: "1px solid var(--line)", background: active ? "var(--ink)" : "var(--surface)", color: active ? "#fff" : "var(--ink)", fontSize: 16 }}>
              <span aria-hidden="true">{n}</span> {label}
            </li>
          );
        })}
      </ol>

      <Card padding={6}>
        {step === 1 && (
          <VStack gap={4}>
            <Heading level={3}>Who is the customer?</Heading>
            <TextInput label="Full name" value={customer.name} onChange={(v) => setCustomer({ ...customer, name: v })} status={errors.name ? { type: "error", message: errors.name } : undefined} isRequired />
            <TextInput label="Phone" value={customer.phone} onChange={(v) => setCustomer({ ...customer, phone: v })} status={errors.phone ? { type: "error", message: errors.phone } : undefined} isRequired />
            <TextInput label="Email" value={customer.email} onChange={(v) => setCustomer({ ...customer, email: v })} status={errors.email ? { type: "error", message: errors.email } : undefined} isRequired />
          </VStack>
        )}

        {step === 2 && (
          <VStack gap={4}>
            <Heading level={3}>What is the event?</Heading>
            <Field label="Event type">
              <select value={eventType} onChange={(e) => setEventType(e.target.value)} style={selectStyle}>
                {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Location">
              <select value={locId} onChange={(e) => { setLocId(e.target.value as LocationId); setSection("full"); }} style={selectStyle}>
                {myLocations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </Field>
            <Field label="Hall">
              <select value={section} onChange={(e) => setSection(e.target.value as SectionId)} style={selectStyle}>
                {loc.sections.map((x) => <option key={x.id} value={x.id}>{x.label} (up to {x.capacity})</option>)}
              </select>
            </Field>
            <Field label="Date" error={errors.date}>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={selectStyle} />
            </Field>
            <Field label="Time">
              <select value={slot} onChange={(e) => setSlot(e.target.value as Slot)} style={selectStyle}>
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
              </select>
            </Field>
            <Field label="Guests" error={errors.guests}>
              <input type="number" min={1} max={sectionInfo.capacity} value={guests} onChange={(e) => setGuests(Number(e.target.value))} style={selectStyle} />
            </Field>
            <Field label="Package">
              <select value={packageName} onChange={(e) => setPackageName(e.target.value)} style={selectStyle}>
                {Object.keys(PACKAGES).map((p) => <option key={p} value={p}>{p} · {money(PACKAGES[p])} per guest</option>)}
              </select>
            </Field>
            {conflicts.length > 0 && (
              <div role="alert" style={{ border: "1px solid var(--danger)", borderRadius: "var(--radius-card)", padding: 14, color: "var(--danger)" }}>
                <strong>That time is taken.</strong> {conflicts.map((c) => `${c.customer} (${c.section === "full" ? "full hall" : `Hall ${c.section.toUpperCase()}`})`).join(", ")} already has this slot. Pick another hall or time.
              </div>
            )}
            {errors.conflict && <Text color="secondary">{errors.conflict}</Text>}
          </VStack>
        )}

        {step === 3 && (
          <VStack gap={4}>
            <Heading level={3}>Review and send</Heading>
            <Text>{customer.name} · {eventType} · {format(parseISO(date), "EEEE, MMMM d, yyyy")} · {slot === "morning" ? "Morning" : "Evening"} · {loc.name}, {sectionInfo.label}</Text>
            <Text>{guests} guests · {packageName}</Text>
            <Row label="Hall and package" value={money(subtotal)} />
            <Row label="HST 13%" value={moneyExact(hst)} />
            <Row label="Total with HST" value={moneyExact(total)} strong />
            <Heading level={4}>Deposit schedule</Heading>
            <Row label="Deposit at signing (30%)" value={moneyExact(dep)} />
            <Row label="Second payment (40%), 60 days before" value={moneyExact(second)} />
            <Row label="Final balance (30%), 14 days before" value={moneyExact(finalPay)} />
            <div style={{ border: "1px dashed var(--line)", borderRadius: "var(--radius-card)", padding: 16 }}>
              <Text size="sm" color="secondary">Contract preview</Text>
              <Text>
                {loc.name}, {sectionInfo.label}. {format(parseISO(date), "MMMM d, yyyy")}, {slot === "morning" ? "morning" : "evening"}. {guests} guests on the {packageName} package. Total {moneyExact(total)} including HST. The hold lasts 72 hours until the client signs.
              </Text>
            </div>
          </VStack>
        )}
      </Card>

      <HStack gap={3} justify="between" style={{ flexWrap: "wrap" }}>
        <Button label="Back" variant="secondary" size="lg" isDisabled={step === 1} onClick={() => setStep((step - 1) as 1 | 2 | 3)} />
        {step < 3 ? (
          <Button label="Continue" variant="primary" size="lg" onClick={next} />
        ) : (
          <Button
            label="Send contract"
            variant="primary"
            size="lg"
            onClick={() => {
              const id = add({
                locationId: locId,
                section,
                date,
                slot,
                eventType,
                customer: customer.name,
                phone: customer.phone,
                email: customer.email,
                guests,
                packageName,
                subtotal,
                chefNotes: "",
                allergies: [],
                menu: [],
                managerId: s.userId,
                status: "hold",
                holdExpiresAt: addHours(now, 72).toISOString(),
              });
              showToast(`Contract sent to ${customer.email}. Booking added to the calendar.`);
              router.push(`/manager/calendar?booking=${id}`);
            }}
          />
        )}
      </HStack>
    </VStack>
  );
}

const selectStyle = { minHeight: 44, fontSize: 16, padding: "8px 10px", borderRadius: 10, border: "1px solid var(--line)", width: "100%", background: "var(--surface)" } as const;

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <label style={{ display: "grid", gap: 6, fontSize: 16 }}>
      {label}
      {children}
      {error && <span role="alert" style={{ color: "var(--danger)", fontSize: 14 }}>{error}</span>}
    </label>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <HStack gap={2} justify="between">
      <Text>{label}</Text>
      <Text weight={strong ? "semibold" : "normal"}>{value}</Text>
    </HStack>
  );
}

export default function NewBookingPage() {
  return (
    <Suspense fallback={null}>
      <NewBookingInner />
    </Suspense>
  );
}
