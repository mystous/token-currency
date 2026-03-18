'use client';
import { useT } from '@/lib/i18n';

type Tab = 'board' | 'list' | 'trend' | 'compare';
interface Props { active: Tab; onChange: (tab: Tab) => void; }

export function TabBar({ active, onChange }: Props) {
  const t = useT();
  const TABS: { id: Tab; label: string }[] = [
    { id: 'board', label: t.tabBoard },
    { id: 'list', label: t.tabCloud },
    { id: 'trend', label: t.tabTrend },
    { id: 'compare', label: t.tabCompare },
  ];
  return (
    <div className="flex gap-1 mb-6 border-b border-border">
      {TABS.map(tab => (
        <button key={tab.id} onClick={() => onChange(tab.id)}
          className={`relative px-4 py-2.5 text-sm font-medium transition-colors -mb-px ${
            active === tab.id
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          }`}>
          {tab.label}
          {active === tab.id && (
            <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-foreground rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
}
