'use client';
import { LOCALES, LocaleCode } from '@/lib/i18n';

interface Props { locale: string; onChange: (code: LocaleCode) => void; }

export function LangSelector({ locale, onChange }: Props) {
  return (
    <select value={locale} onChange={e => onChange(e.target.value as LocaleCode)}
      className="text-[10px] sm:text-[11px] pl-2 pr-6 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/60 font-medium appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%239ca3af%22%3E%3Cpath%20d%3D%22M5.23%207.21a.75.75%200%20011.06.02L10%2011.168l3.71-3.938a.75.75%200%20111.08%201.04l-4.25%204.5a.75.75%200%2001-1.08%200l-4.25-4.5a.75.75%200%2001.02-1.06z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:16px] bg-[right_2px_center] bg-no-repeat">
      {LOCALES.map(l => (
        <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
      ))}
    </select>
  );
}
