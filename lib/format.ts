// 화면은 서버에서 그려지므로 시간대를 정하지 않으면 서버 시간대(UTC)로 보인다.
export function formatDateTime(value: string): string {
  // 날짜만 있는 값은 UTC 자정으로 읽힌다. 시각을 붙이거나 시간대를 옮기지 않고 그 날짜를 보여준다.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(value).toLocaleDateString('ko-KR', { timeZone: 'UTC' })
  return new Date(value).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
}

const percent = new Intl.NumberFormat('ko-KR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

/** API가 주는 0~1 비율을 백분율로 보여준다. */
export function formatRate(ratio: number | null | undefined): string {
  if (ratio == null || !Number.isFinite(ratio)) return '-'
  // 아주 작은 값이 0으로 보이지 않게 한다.
  if (ratio > 0 && ratio < 0.0001) return '0.01% 미만'
  return percent.format(ratio)
}
