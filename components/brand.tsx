import Link from "next/link";
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="ZAM PromptOS home">
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        ZAM <strong>PromptOS</strong>
        {!compact && <small>THINK CLEARER. CREATE BETTER.</small>}
      </span>
    </Link>
  );
}
