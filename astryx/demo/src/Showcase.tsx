import {useState} from 'react';
import {Avatar} from '@astryxdesign/core/Avatar';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {CodeBlock} from '@astryxdesign/core/CodeBlock';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {Slider} from '@astryxdesign/core/Slider';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Table} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {Token} from '@astryxdesign/core/Token';
import {Tooltip} from '@astryxdesign/core/Tooltip';
import {useToast} from '@astryxdesign/core/Toast';
import {VStack} from '@astryxdesign/core/VStack';

// A type alias (not an interface) so it satisfies Table's Record<string, unknown> bound.
type Mission = {
  id: string;
  name: string;
  crew: string;
  status: string;
  eta: string;
};

const MISSIONS: Mission[] = [
  {id: 'm1', name: 'Kepler Relay', crew: 'Ada', status: 'In flight', eta: '04:12'},
  {id: 'm2', name: 'Europa Survey', crew: 'Linus', status: 'Docked', eta: '—'},
  {id: 'm3', name: 'Lagrange Depot', crew: 'Grace', status: 'In flight', eta: '11:40'},
  {id: 'm4', name: 'Oort Beacon', crew: 'Dennis', status: 'Standby', eta: '23:05'},
];

const SNIPPET = `import {Button} from '@astryxdesign/core/Button';
import {useToast} from '@astryxdesign/core/Toast';

export function Launch() {
  const toast = useToast();
  return (
    <Button
      label="Engage"
      variant="primary"
      onClick={() => toast({body: 'Warp drive online'})}
    />
  );
}`;

const FILTERS = ['In flight', 'Docked', 'Standby'] as const;

/** Extra Astryx components, each wired to something you can poke at. */
export function Showcase() {
  const toast = useToast();
  const [tab, setTab] = useState('missions');
  const [warp, setWarp] = useState(4);
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState<string[]>([...FILTERS]);
  const rows = MISSIONS.filter((m) => filters.includes(m.status));

  return (
    <VStack gap={6} paddingBlockStart={10}>
      <Banner
        status="info"
        title="Astryx 0.7.17 (beta)"
        description="Everything below is a stock component. Click around."
        isDismissable
        collapsible={false}
      />

      <Card className="glass" padding={5}>
        <VStack gap={5}>
          <TabList value={tab} onChange={setTab} hasDivider>
            <Tab value="missions" label="Missions" />
            <Tab value="controls" label="Controls" />
            <Tab value="code" label="Code" />
          </TabList>

          {tab === 'missions' && (
            <VStack gap={4}>
              <HStack gap={2} wrap="wrap" align="center">
                <Text type="supporting" color="secondary">Filter</Text>
                {FILTERS.map((f) =>
                  filters.includes(f) ? (
                    <Token
                      key={f}
                      label={f}
                      color="cyan"
                      onRemove={() => setFilters((cur) => cur.filter((x) => x !== f))}
                    />
                  ) : (
                    <Button
                      key={f}
                      label={`+ ${f}`}
                      size="sm"
                      variant="secondary"
                      onClick={() => setFilters((cur) => [...cur, f])}
                    />
                  ),
                )}
              </HStack>
              <Table<Mission>
                data={rows}
                idKey="id"
                hasHover
                columns={[
                  {key: 'name', header: 'Mission'},
                  {
                    key: 'crew',
                    header: 'Crew',
                    renderCell: (m: Mission) => (
                      <HStack gap={2} align="center">
                        <Avatar name={m.crew} size="sm" />
                        <Text>{m.crew}</Text>
                      </HStack>
                    ),
                  },
                  {key: 'status', header: 'Status'},
                  {key: 'eta', header: 'ETA', align: 'end'},
                ]}
              />
            </VStack>
          )}

          {tab === 'controls' && (
            <Grid columns={{minWidth: 280, max: 2}} gap={6}>
              <Slider
                label="Warp factor"
                description="Drag me. Values are announced to screen readers too."
                value={warp}
                onChange={(v: number) => setWarp(v)}
                min={1}
                max={9}
                marks={[{value: 1, label: '1'}, {value: 5, label: '5'}, {value: 9, label: '9'}]}
                formatValue={(v: number) => `Warp ${v}`}
              />
              <VStack gap={3} align="start">
                <Text color="secondary">
                  Current setting: <Text as="span" weight="semibold">Warp {warp}</Text>
                </Text>
                <HStack gap={3} wrap="wrap">
                  <Tooltip content="Opens a modal Dialog">
                    <Button label="Launch sequence" variant="primary" onClick={() => setOpen(true)} />
                  </Tooltip>
                  <Tooltip content="Fires a non-blocking Toast">
                    <Button
                      label="Ping the fleet"
                      variant="secondary"
                      onClick={() => toast({body: `Fleet pinged at warp ${warp}`})}
                    />
                  </Tooltip>
                </HStack>
              </VStack>
            </Grid>
          )}

          {tab === 'code' && <CodeBlock code={SNIPPET} language="tsx" title="Launch.tsx" hasLineNumbers width="100%" />}
        </VStack>
      </Card>

      <Dialog isOpen={open} onOpenChange={setOpen} purpose="form">
        <DialogHeader
          title="Engage warp drive?"
          subtitle={`Target: Warp ${warp}. This is only a demo.`}
          onOpenChange={setOpen}
        />
        <VStack gap={4} padding={5}>
          <Heading level={3}>Pre-flight check</Heading>
          <Text color="secondary">All systems nominal. Escape or the close button dismisses this.</Text>
          <HStack gap={3} justify="end">
            <Button label="Abort" variant="secondary" onClick={() => setOpen(false)} />
            <Button
              label="Engage"
              variant="primary"
              onClick={() => {
                setOpen(false);
                toast({body: `Warp ${warp} engaged`});
              }}
            />
          </HStack>
        </VStack>
      </Dialog>
    </VStack>
  );
}
