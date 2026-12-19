export default function SentinelLogo({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M20 3.5 33 8.3v10.4c0 8.8-5.3 14.7-13 18-7.7-3.3-13-9.2-13-18V8.3L20 3.5Z"
        fill="#7C56D9"
        fillOpacity=".2"
        stroke="#BFA7FF"
        strokeWidth="1.5"
      />
      <path
        d="M25.2 13.8c-1.3-1.2-3-1.8-5-1.8-3 0-5 1.4-5 3.7 0 2.1 1.6 3.1 4.9 3.8 3.2.7 4.8 1.7 4.8 3.8 0 2.4-2 4-5.2 4-2.3 0-4.2-.8-5.7-2.3"
        stroke="#F7F2FF"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <circle cx="28.2" cy="11.4" r="1.4" fill="#D9C9FF" />
    </svg>
  )
}
