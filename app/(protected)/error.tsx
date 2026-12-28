'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminPageError({ reset }: { reset: () => void }) {
  const router = useRouter()
  const [retrying, startTransition] = useTransition()

  // reset()만으로는 서버에서 받은 오류를 다시 그릴 뿐이라, 서버 자료부터 다시 불러온다.
  function retry() {
    startTransition(() => {
      router.refresh()
      reset()
    })
  }

  return (
    <section className="rounded-[28px] bg-white p-6 shadow-panel">
      <h1 className="text-xl font-semibold text-ink">관리자 데이터를 불러오지 못했습니다.</h1>
      <button
        onClick={retry}
        disabled={retrying}
        type="button"
        className="mt-4 rounded-full bg-forest px-4 py-2 text-white disabled:opacity-60"
      >
        다시 시도
      </button>
    </section>
  )
}
