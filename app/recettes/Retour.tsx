import Link from "next/link";

export default function Retour({ href, label }: { href: string; label: string }) {
  return (
    <Link prefetch={true} href={href} className="-ml-2 inline-flex items-center gap-1 rounded-full py-2 pl-1 pr-3 font-semibold text-sauge">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      {label}
    </Link>
  );
}
