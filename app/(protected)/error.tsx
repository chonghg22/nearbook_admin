'use client'

export default function AdminPageError({ reset }: { reset: () => void }) {
  return (
    <section className="rounded-[28px] bg-white p-6 shadow-panel">
      <h1 className="text-xl font-semibold text-ink">관리자 데이터를 불러오지 못했습니다.</h1>
      <button onClick={reset} type="button" className="mt-4 rounded-full bg-forest px-4 py-2 text-white">
        다시 시도
      </button>
    </section>
  )
}
