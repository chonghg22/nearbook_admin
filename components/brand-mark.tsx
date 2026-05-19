export function BrandMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 512 512" role="img" aria-hidden="true">
      <rect width="512" height="512" rx="128" fill="#234b3a" />
      <path d="M136 224 256 140l120 84v137a7 7 0 0 1-7 7H143a7 7 0 0 1-7-7V224Z" fill="#dff3e6" />
      <path d="M136 224 256 140l120 84v137a7 7 0 0 1-7 7H256V224H136Z" fill="#88c29a" />
      <path d="M300 156h15a5 5 0 0 1 5 5v23h-20v-28Z" fill="#5f9d73" />
      <path d="M237 224h15v148a4 4 0 0 1-4 4h-11V224Z" fill="#173225" />
      <circle cx="256" cy="428" r="26" fill="#f0c45a" />
    </svg>
  )
}
