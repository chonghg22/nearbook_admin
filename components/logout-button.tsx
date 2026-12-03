export function LogoutButton() {
  return (
    <form action="/auth-api/logout" method="post">
      <button
        type="submit"
        className="rounded-full border border-line px-3 py-2 text-sm font-medium text-ink transition hover:bg-stone-100"
      >
        로그아웃
      </button>
    </form>
  )
}
