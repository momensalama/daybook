import type { ReactNode } from "react";

const paths = {
  book: <><rect x="5" y="3.5" width="14.5" height="17" rx="2" /><path d="M8.5 3.5v17m3-12.5h4.5m-4.5 3.5h3" /></>,
  arrow: <path d="M4.5 12h14m-5-5 5 5-5 5" />,
  back: <path d="M19.5 12h-14m5-5-5 5 5 5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  down: <path d="M12 4.5v14m-5-5 5 5 5-5" />,
  pen: <path d="m14.5 5.5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Zm7 0h9" />,
  trend: <><path d="M4 5v14h16M7 15l4-4 3 1.5L19 7" /><path d="M15.5 7H19v3.5" /></>,
  chat: <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.3-3.4A7.5 7.5 0 1 1 20 11.5ZM9 11.5h6m-6 3h4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5.5 12.5 4 4 9-9" />,
  sparkle: <><path d="M11 3.5c.9 4.4 2.6 6.1 7 7-4.4.9-6.1 2.6-7 7-.9-4.4-2.6-6.1-7-7 4.4-.9 6.1-2.6 7-7ZM18 14.5v5m-2.5-2.5h5" /></>,
  trash: <><path d="M5 7h14M9 7V4.5h6V7m-8.5 0 1 13h9l1-13M10 10.5v6m4-6v6" /></>,
} satisfies Record<string, ReactNode>;

export default function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}
