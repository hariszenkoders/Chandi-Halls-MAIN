"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useDemo } from "@/lib/store";
import { OpsGate, PageHeader } from "@/components/ui";
import { money } from "@/lib/rules";

const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];

/* Sample staff hours for the week. Hours are per shift; the overtime line is 40 hours. */
const STAFF = [
  { name: "Kamal (servers)", hours: [8, 8, 10, 0, 8, 0, 8], rate: 22 },
  { name: "Priya (bar)", hours: [0, 6, 10, 9, 0, 6, 0], rate: 24 },
  { name: "Dev (kitchen)", hours: [10, 10, 11, 0, 10, 0, 6], rate: 26 },
  { name: "Asha (door)", hours: [0, 6, 10, 0, 0, 0, 0], rate: 20 },
];

const EVENT_LABOUR = [
  { event: "Gateway wedding (400)", hours: 96, cost: 2480 },
  { event: "Victoria wedding (300)", hours: 72, cost: 1880 },
  { event: "Banquet corporate (250)", hours: 58, cost: 1490 },
];

export default function StaffPage() {
  const plan = useDemo((s) => s.plan);
  return (
    <OpsGate
      plan={plan}
      title="Staff"
      description="The weekly schedule, staffing per event, overtime alerts and labour cost per event."
      bullets={["Weekly schedule grid", "Overtime alerts at 40 hours", "Labour cost per event", "Clock-in kiosk for shifts"]}
    >
      <VStack gap={6}>
        <PageHeader title="Staff schedule" subtitle="Sample data. Hours shown per day." />
        <Card padding={4}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
              <caption style={{ textAlign: "left", padding: "8px 0", fontWeight: 600 }}>Hours by day</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ textAlign: "left", padding: 8 }}>Staff</th>
                  {DAYS.map((d) => (
                    <th key={d} scope="col" style={{ padding: 8 }}>{d}</th>
                  ))}
                  <th scope="col" style={{ padding: 8 }}>Week</th>
                </tr>
              </thead>
              <tbody>
                {STAFF.map((p) => {
                  const total = p.hours.reduce((n, h) => n + h, 0);
                  return (
                    <tr key={p.name} style={{ borderTop: "1px solid var(--line)" }}>
                      <th scope="row" style={{ textAlign: "left", padding: 8, fontWeight: 500 }}>{p.name}</th>
                      {p.hours.map((h, i) => (
                        <td key={i} style={{ textAlign: "center", padding: 8 }}>{h || "–"}</td>
                      ))}
                      <td style={{ textAlign: "center", padding: 8, fontWeight: 600 }}>
                        {total} {total > 40 && <Badge variant="warning" label="Overtime" />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card padding={5}>
          <VStack gap={3}>
            <Heading level={3}>Labour cost per event</Heading>
            {EVENT_LABOUR.map((e) => (
              <HStack key={e.event} gap={3} justify="between">
                <Text>{e.event}</Text>
                <Text>{e.hours} hours · {money(e.cost)}</Text>
              </HStack>
            ))}
          </VStack>
        </Card>
      </VStack>
    </OpsGate>
  );
}
