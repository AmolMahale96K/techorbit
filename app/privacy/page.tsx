import { ContentPage, PolicyNote } from "@/components/content-page";

export default function PrivacyPage() {
  return <ContentPage eyebrow="PRIVACY" title="Your learning data." intro="A transparent overview of the information used to operate this version of TechOrbit.">
    <PolicyNote />
    <section><h2>Information we store</h2><p>Account details (name and email), password hashes, saved learning progress, note access grants, and service events such as PDF opens may be stored to provide the platform and protect access.</p></section>
    <section><h2>How it is used</h2><p>We use this information to authenticate accounts, restore learning progress, authorize protected content, provide support, and maintain an administrative audit trail.</p></section>
    <section><h2>Retention and requests</h2><p>Contact <a href="mailto:hello@techorbit.in">hello@techorbit.in</a> to ask about access, correction, or deletion of your account data. Production retention, subprocessors, and regional requirements should be documented before public launch.</p></section>
  </ContentPage>;
}
