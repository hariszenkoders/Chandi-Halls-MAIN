import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";

/* Sample leads only: no real CRM data is connected in this prototype. */
const LEADS = [
  { name: "Sample lead: Wedding enquiry", source: "Google", when: "2 hours ago" },
  { name: "Sample lead: Corporate dinner", source: "Referral", when: "Yesterday" },
  { name: "Sample lead: Birthday (40th)", source: "Instagram", when: "2 days ago" },
];

export function LeadsPanel() {
  return (
    <Card padding={5}>
      <VStack gap={3}>
        <Heading level={3}>New leads</Heading>
        {LEADS.map((l) => (
          <HStack key={l.name} gap={3} align="center" justify="between" style={{ flexWrap: "wrap" }}>
            <VStack gap={0}>
              <Text>{l.name}</Text>
              <Text size="sm" color="secondary">{l.when}</Text>
            </VStack>
            <Badge variant="info" label={l.source} />
          </HStack>
        ))}
      </VStack>
    </Card>
  );
}
