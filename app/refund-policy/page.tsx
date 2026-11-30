import { ContentPage, PolicyNote } from "@/components/content-page";

export default function RefundPolicyPage() {
  return <ContentPage eyebrow="REFUND POLICY" title="Clear terms before payment." intro="No paid checkout is currently enabled on TechOrbit.">
    <PolicyNote />
    <section><h2>No live transactions</h2><p>This deployment does not accept or confirm payment. No purchase should be considered complete from a client-side screen or demo state.</p></section>
    <section><h2>Before paid access launches</h2><p>Any future paid product will show its price, access duration, refund eligibility, and support contact before payment. The final refund terms will be published here before checkout is enabled.</p></section>
    <section><h2>Support</h2><p>For an existing manually granted entitlement or account issue, contact <a href="mailto:hello@techorbit.in">hello@techorbit.in</a>.</p></section>
  </ContentPage>;
}
