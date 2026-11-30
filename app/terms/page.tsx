import { ContentPage, PolicyNote } from "@/components/content-page";

export default function TermsPage() {
  return <ContentPage eyebrow="TERMS OF USE" title="Using TechOrbit." intro="A straightforward starting point for using the learning platform.">
    <PolicyNote />
    <section><h2>Use of learning materials</h2><p>TechOrbit materials are provided for personal learning. Do not redistribute, resell, or use protected content outside the access granted to your account.</p></section>
    <section><h2>Accounts and security</h2><p>Provide accurate account details, keep your credentials private, and contact support if you suspect unauthorized access. TechOrbit may suspend accounts that abuse the service or compromise its security.</p></section>
    <section><h2>Availability and updates</h2><p>Content and platform features may change as the service develops. We will describe paid access, duration, and applicable terms before enabling paid checkout.</p></section>
  </ContentPage>;
}
