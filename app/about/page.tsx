import { ContentPage } from "@/components/content-page";

export default function AboutPage() {
  return <ContentPage eyebrow="ABOUT TECHORBIT" title="Learn technology with clarity." intro="TechOrbit is a learning space for curious people who want to understand technology and use it with confidence.">
    <section><h2>Built around understanding</h2><p>Our learning paths begin with the foundations, connect concepts to practical examples, and give learners room to revisit the ideas that matter.</p></section>
    <section><h2>Learn at your pace</h2><p>Browse open learning resources, create an account to save progress, and use concise study notes as a companion to your learning.</p></section>
    <section><h2>Stay connected</h2><p>Questions or feedback? Write to <a href="mailto:hello@techorbit.in">hello@techorbit.in</a>.</p></section>
  </ContentPage>;
}
