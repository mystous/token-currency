// 시뮬레이션 데이터 제거됨 — 실제 히스토리는 SQLite DB에서 /api/history로 제공
// 이 파일은 하위 호환성을 위해 유지 (TrendPage에서 import)

export function getMonthLabels(months: number): string[] {
  const labels: string[] = [];
  const now = new Date();
  for (let i = months; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = String(d.getFullYear()).slice(2);
    const m = d.getMonth() + 1;
    labels.push(`'${y}.${m}`);
  }
  return labels;
}
