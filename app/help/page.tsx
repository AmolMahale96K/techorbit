import Link from "next/link";
import { ContentPage } from "@/components/content-page";

export default function HelpPage() {
  return <ContentPage eyebrow="LEARNER SUPPORT" title="How can we help?" intro="Get help with your account, course progress, notes, or access.">
    <section><h2>Account and progress</h2><p>Sign in to your account to view your learning space. If you cannot access your account, email us from the address associated with it.</p></section>
    <section><h2>Notes and PDF reader</h2><p>Free and paid notes are labelled in the library. Private notes require an account with recorded access. The reader depends on your browser’s built-in PDF viewer.</p></section>
    <section><h2>Contact</h2><p>Email <a href="mailto:hello@techorbit.in">hello@techorbit.in</a> and include the page you were using. Do not send passwords or payment-card details.</p></section>
    <section><h2>Popular questions</h2><details><summary>Can I download a protected PDF?</summary><p>Protected files are served through authenticated private routes. The reader is intended for viewing; web technology cannot prevent screenshots or screen recording.</p></details><details><summary>Is checkout available?</summary><p>No. Paid checkout will only be enabled after provider integration and server-side payment verification are in place.</p></details><p><Link href="/membership">Compare learning options</Link> or <Link href="/courses">browse courses</Link>.</p></section>
  </ContentPage>;
}
