'use client';
import { useState, useEffect, useCallback } from 'react';
import { MODELS } from '@/lib/models';

interface CloudEntry {
  id: number; model_id: string; model_name: string; provider: string; cloud_badge: string;
  tier: string; input_usd: number; output_usd: number; region: string | null;
  source_url: string | null; scraped_at: string; updated_at: string;
}
interface Meta { lastScraped: string | null; totalEntries: number; providers: string[] }

const BADGES = ['aws', 'azure', 'gcp', 'together', 'fireworks', 'deepinfra', 'direct'];
const TIERS = ['Standard', 'Batch', 'Provisioned', 'Priority', 'Flex'];

export default function AdminPage() {
  const [pw, setPw] = useState('');
  const [authed, setAuthed] = useState(false);
  const [entries, setEntries] = useState<CloudEntry[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // 수동 추가 폼
  const [form, setForm] = useState({
    model_id: MODELS[0]?.id ?? '', provider: '', cloud_badge: 'aws', tier: 'Standard',
    input_usd: '', output_usd: '', region: '', source_url: '',
  });

  const headers = { 'Content-Type': 'application/json', 'x-admin-password': pw };

  const loadData = useCallback(async () => {
    const res = await fetch(`/api/admin/scrape?pw=${encodeURIComponent(pw)}`);
    if (!res.ok) { setAuthed(false); return; }
    const data = await res.json();
    setEntries(data.prices); setMeta(data.meta); setAuthed(true);
  }, [pw]);

  const login = async () => { await loadData(); };

  const crawl = async (provider: string) => {
    setLoading(true); setMsg('');
    const res = await fetch('/api/admin/scrape', {
      method: 'POST', headers, body: JSON.stringify({ action: 'crawl', provider }),
    });
    const data = await res.json();
    const msgs = (data.results ?? []).map((r: any) =>
      `${r.provider}: ${r.count} entries${r.error ? ' (Error: ' + r.error + ')' : ' ✓'}`
    );
    setMsg(msgs.join(' | ') || 'No results');
    await loadData(); setLoading(false);
  };

  const addManual = async () => {
    if (!form.provider || !form.input_usd || !form.output_usd) { setMsg('Fill required fields'); return; }
    setLoading(true);
    const model = MODELS.find(m => m.id === form.model_id);
    await fetch('/api/admin/scrape', {
      method: 'POST', headers,
      body: JSON.stringify({
        action: 'add', ...form,
        model_name: model?.name ?? form.model_id,
        input_usd: parseFloat(form.input_usd), output_usd: parseFloat(form.output_usd),
      }),
    });
    setMsg('Added'); await loadData(); setLoading(false);
  };

  const del = async (id: number) => {
    await fetch('/api/admin/scrape', { method: 'DELETE', headers, body: JSON.stringify({ id }) });
    await loadData();
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="card p-6 w-80">
          <h1 className="text-lg font-bold mb-4">Admin Login</h1>
          <input type="password" value={pw} onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && login()}
            placeholder="Password" className="w-full px-3 py-2 border rounded-lg mb-3 text-sm dark:bg-gray-800 dark:border-gray-700" />
          <button onClick={login} className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold">Cloud Pricing Admin</h1>
          <a href="/" className="text-sm text-blue-600 hover:underline">← Back to Board</a>
        </div>

        {/* 메타 정보 */}
        {meta && (
          <div className="card p-4 mb-6 grid grid-cols-3 gap-4 text-center text-sm">
            <div><div className="text-2xl font-bold">{meta.totalEntries}</div><div className="text-gray-400">Total Entries</div></div>
            <div><div className="text-2xl font-bold">{meta.providers.length}</div><div className="text-gray-400">Providers</div></div>
            <div><div className="text-xs text-gray-400 mt-1">Last Scraped</div><div className="text-sm font-medium">{meta.lastScraped ? new Date(meta.lastScraped).toLocaleString() : 'Never'}</div></div>
          </div>
        )}

        {/* 스크래핑 버튼 */}
        <div className="card p-4 mb-6">
          <h2 className="text-sm font-semibold mb-3">Crawl Cloud Pricing</h2>
          <div className="flex gap-2 flex-wrap">
            {[
              { key: 'all', label: 'Crawl All', color: 'bg-violet-600 hover:bg-violet-700' },
              { key: 'aws', label: 'AWS Bedrock', color: 'bg-amber-600 hover:bg-amber-700' },
              { key: 'azure', label: 'Azure OpenAI', color: 'bg-blue-600 hover:bg-blue-700' },
              { key: 'gcp', label: 'GCP Vertex AI', color: 'bg-green-600 hover:bg-green-700' },
            ].map(b => (
              <button key={b.key} onClick={() => crawl(b.key)} disabled={loading}
                className={`px-4 py-2 text-white rounded-lg text-xs font-medium disabled:opacity-50 ${b.color}`}>
                {loading ? 'Crawling...' : b.label}
              </button>
            ))}
          </div>
          {msg && <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded">{msg}</div>}
        </div>

        {/* 수동 추가 */}
        <div className="card p-4 mb-6">
          <h2 className="text-sm font-semibold mb-3">Manual Entry</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            <select value={form.model_id} onChange={e => setForm({ ...form, model_id: e.target.value })}
              className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700">
              {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input value={form.provider} onChange={e => setForm({ ...form, provider: e.target.value })}
              placeholder="Provider (e.g. AWS Bedrock)" className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700" />
            <select value={form.cloud_badge} onChange={e => setForm({ ...form, cloud_badge: e.target.value })}
              className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700">
              {BADGES.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            <select value={form.tier} onChange={e => setForm({ ...form, tier: e.target.value })}
              className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700">
              {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <input value={form.input_usd} onChange={e => setForm({ ...form, input_usd: e.target.value })}
              placeholder="Input $/1M" type="number" step="0.01" className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700" />
            <input value={form.output_usd} onChange={e => setForm({ ...form, output_usd: e.target.value })}
              placeholder="Output $/1M" type="number" step="0.01" className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700" />
            <input value={form.source_url} onChange={e => setForm({ ...form, source_url: e.target.value })}
              placeholder="Source URL" className="px-2 py-1.5 text-xs border rounded-lg dark:bg-gray-800 dark:border-gray-700" />
            <button onClick={addManual} disabled={loading}
              className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50">
              Add
            </button>
          </div>
        </div>

        {/* 데이터 테이블 */}
        <div className="card overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                {['Model', 'Provider', 'Badge', 'Tier', 'Input/1M', 'Output/1M', 'Blend', 'Source', 'Scraped', ''].map(h => (
                  <th key={h} className="text-left py-2 px-2 text-[10px] font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-1.5 px-2 whitespace-nowrap">{e.model_name}</td>
                  <td className="py-1.5 px-2">{e.provider}</td>
                  <td className="py-1.5 px-2"><span className="badge bg-gray-100 dark:bg-gray-800">{e.cloud_badge}</span></td>
                  <td className="py-1.5 px-2 text-gray-400">{e.tier}</td>
                  <td className="py-1.5 px-2 tabular-nums">${e.input_usd}</td>
                  <td className="py-1.5 px-2 tabular-nums">${e.output_usd}</td>
                  <td className="py-1.5 px-2 tabular-nums font-medium">${(e.input_usd * 0.75 + e.output_usd * 0.25).toFixed(3)}</td>
                  <td className="py-1.5 px-2">
                    {e.source_url ? <a href={e.source_url} target="_blank" className="text-blue-500 underline">link</a> : '—'}
                  </td>
                  <td className="py-1.5 px-2 text-gray-400 whitespace-nowrap">{new Date(e.scraped_at).toLocaleDateString()}</td>
                  <td className="py-1.5 px-2">
                    <button onClick={() => del(e.id)} className="text-rose-500 hover:text-rose-700 text-[10px]">✕</button>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr><td colSpan={10} className="py-8 text-center text-gray-400">No cloud pricing data yet. Scrape or add manually above.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
