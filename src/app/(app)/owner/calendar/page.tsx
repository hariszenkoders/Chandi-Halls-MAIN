"use client";

import { CalendarView } from "@/components/calendar-view";
import { PageHeader } from "@/components/ui";

export default function OwnerCalendar() {
  return (
    <>
      <PageHeader title="Calendar" subtitle="Halls, holds and conflicts across all locations. Pick a location to see free halls." />
      <CalendarView mode="owner" />
    </>
  );
}
