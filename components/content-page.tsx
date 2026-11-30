import Link from "next/link";

export function ContentPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="page-shell">
      <div className="container">
        <header className="page-intro">
          <div className="eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>
        <div className="content-page-body">{children}</div>
      </div>
    </div>
  );
}

export function PolicyNote() {
  return <p className="policy-note">This is an operational starting point, not legal advice. Have the final policy reviewed for your business and applicable laws before launch.</p>;
}

export function ContentLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="text-link" href={href}>{children}</Link>;
}
