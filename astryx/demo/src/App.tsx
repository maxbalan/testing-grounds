import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import {Badge} from '@astryxdesign/core/Badge';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {Kbd} from '@astryxdesign/core/Kbd';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {Switch} from '@astryxdesign/core/Switch';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {Showcase} from './Showcase';

const GREETINGS = [
  'Hello, World',
  'Hola, Mundo',
  'Bonjour, Monde',
  'Hallo, Welt',
  'Ciao, Mondo',
  'こんにちは、世界',
  'Olá, Mundo',
  'Salut, Lume',
  'Hej, Världen',
  'Привіт, Світе',
];
const GLYPHS = '▯▮▰▱◢◣◤◥01<>/\\+*#';
const FRAME_MS = 28;

/** Decodes `target` from noise, one character locking in per few frames. */
function useDecode(target: string): string {
  const [text, setText] = useState('');
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setText(target);
      return;
    }
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const locked = Math.floor(frame / 2);
      setText(
        [...target]
          .map((ch, i) =>
            i < locked || ch === ' ' || ch === ','
              ? ch
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join(''),
      );
      if (locked >= target.length) window.clearInterval(id);
    }, FRAME_MS);
    return () => window.clearInterval(id);
  }, [target]);
  return text;
}

/** A smoothly wandering 0..100 signal, so the telemetry looks alive. */
function useSignal(base: number, spread: number, seed: number): number {
  const [v, setV] = useState(base);
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now() / 1000;
      const n = Math.sin(t * 0.7 + seed) * 0.6 + Math.sin(t * 1.9 + seed * 2) * 0.4;
      setV(Math.max(0, Math.min(100, Math.round(base + n * spread))));
    }, 700);
    return () => window.clearInterval(id);
  }, [base, spread, seed]);
  return v;
}

function Sparkline({seed}: {seed: number}) {
  const ref = useRef<SVGPolylineElement>(null);
  const history = useRef<number[]>(Array.from({length: 48}, () => 50));
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now() / 1000;
      const y = 50 + Math.sin(t * 1.3 + seed) * 22 + Math.sin(t * 3.1 + seed) * 10;
      history.current = [...history.current.slice(1), y];
      ref.current?.setAttribute(
        'points',
        history.current.map((p, i) => `${(i / 47) * 200},${100 - p}`).join(' '),
      );
    }, 120);
    return () => window.clearInterval(id);
  }, [seed]);
  return (
    <svg className="spark" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        ref={ref}
        fill="none"
        stroke="var(--glow-c)"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Metric({label, base, spread, seed, unit}: {
  label: string; base: number; spread: number; seed: number; unit: string;
}) {
  const value = useSignal(base, spread, seed);
  return (
    <Card className="glass" padding={5} elevation="low">
      <VStack gap={3}>
        <HStack justify="between" align="center">
          <Text type="label" color="secondary">{label}</Text>
          <StatusDot variant="success" label={`${label} nominal`} isPulsing />
        </HStack>
        <Text size="4xl" weight="semibold" hasTabularNumbers>{value}{unit}</Text>
        <Sparkline seed={seed} />
        <ProgressBar label={label} isLabelHidden value={value} />
      </VStack>
    </Card>
  );
}

export function App() {
  const [i, setI] = useState(0);
  const [isDark, setIsDark] = useState(true);
  const text = useDecode(GREETINGS[i]);
  const next = useCallback(() => setI((n) => (n + 1) % GREETINGS.length), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next]);

  const stamp = useMemo(() => new Date().toISOString().slice(0, 10), []);

  return (
    <Theme theme={neutralTheme} mode={isDark ? 'dark' : 'light'}>
      <div className="stage">
        <main className="page">
          <HStack justify="between" align="center" wrap="wrap" gap={4}>
            <HStack gap={3} align="center">
              <StatusDot variant="accent" label="Online" isPulsing />
              <Text type="label">astryx / demo</Text>
              <Badge variant="purple" label="beta 0.7.17" />
            </HStack>
            <Switch label="Dark mode" value={isDark} onChange={setIsDark} labelPosition="start" />
          </HStack>

          <VStack gap={6} paddingBlockStart={10} paddingBlockEnd={10}>
            <Text color="secondary" type="large">Incoming transmission · {stamp}</Text>
            <Heading level={1} className="hero-title" textWrap="balance">
              {text}
              <span className="caret" aria-hidden="true" />
            </Heading>
            <Text type="large" color="secondary" as="p">
              Every panel, badge, meter and switch on this page is a stock Astryx
              component. The glow is about thirty lines of CSS.
            </Text>
            <HStack gap={3} align="center" wrap="wrap">
              <Button label="Say hello again" variant="primary" size="lg" onClick={next} />
              <Button
                label="Read the docs"
                variant="secondary"
                size="lg"
                href="https://astryx.atmeta.com/components"
                target="_blank"
                rel="noopener noreferrer"
              />
              <HStack gap={2} align="center">
                <Text color="secondary" type="supporting">or press</Text>
                <Kbd keys="Space" />
              </HStack>
            </HStack>
          </VStack>

          <Grid columns={{minWidth: 240, max: 3}} gap={5}>
            <Metric label="Signal" base={72} spread={20} seed={1} unit="%" />
            <Metric label="Warp core" base={58} spread={30} seed={4} unit="%" />
            <Metric label="Latency" base={30} spread={18} seed={9} unit="ms" />
          </Grid>

          <Showcase />
        </main>
      </div>
    </Theme>
  );
}
