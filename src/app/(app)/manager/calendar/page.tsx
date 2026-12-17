"use client";

import { CalendarView } from "@/components/calendar-view";
import { PageHeader } from "@/components/ui";

export default function ManagerCalendar() {
  return (
    <>
      <PageHeader title="Calendar" subtitle="Pick a location, then a free hall to start a booking. Holds count down to expiry." />
      <CalendarView mode="manager" />
    </>
  );
}
