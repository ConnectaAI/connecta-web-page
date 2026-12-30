export function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      className={up ? 'arr up' : 'arr'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12H21M13 4l8 8-8 8" />
    </svg>
  );
}

export function CalendarIcon({ checked = false }: { checked?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <rect x="2.5" y="5" width="19" height="16" rx="4" />
      <path d="M7.5 2.5V7M16.5 2.5V7M3 10h18" />
      {checked && <path d="M8 15.5l2.5 2.5 5-5" />}
    </svg>
  );
}

export function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 15V7q0-4 4-4h10q4 0 4 4v7q0 4-4 4h-7l-5 4v-4q-2-1-2-3Z" />
      <path d="M8 10.5h8" />
    </svg>
  );
}
