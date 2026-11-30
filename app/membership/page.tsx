import Link from "next/link";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { learningPaths } from "@/lib/courses";

export default function MembershipPage() {
  const startingPrice = Math.min(...learningPaths.filter((course) => course.price_cents > 0).map((course) => course.price_cents));
  return <div className="page-shell"><div className="container">
    <div className="page-intro"><div className="eyebrow">GROW AT YOUR OWN PACE</div><h1>Choose how you <span className="gradient-text">want to learn.</span></h1><p>Browse open resources or compare transparent course options. No payment is collected in this deployment.</p></div>
    <div className="pricing-grid membership-grid">
      <article className="pricing-card"><span className="pricing-label">A GOOD PLACE TO BEGIN</span><h2>Free</h2><p className="pricing-price">₹0 <small>forever</small></p><p>Get familiar with TechOrbit and see what clicks.</p><ul><li><Check size={15} /> Public course previews</li><li><Check size={15} /> Free study notes</li><li><Check size={15} /> Account and saved progress</li></ul><Link className="button button-outline" href="/register">Create a free account <ArrowRight size={15} /></Link></article>
      <article className="pricing-card"><span className="pricing-label">LEARN ONE SKILL</span><h2>Single course</h2><p className="pricing-price">From ₹{(startingPrice / 100).toLocaleString("en-IN")} <small>one-time · varies by course</small></p><p>Pick one structured path and build your understanding step by step.</p><ul><li><Check size={15} /> Full course curriculum</li><li><Check size={15} /> Track lesson completion</li><li><Check size={15} /> Price shown on each course</li></ul><Link className="button button-outline" href="/courses">Compare courses <ArrowRight size={15} /></Link></article>
      <article className="pricing-card pricing-highlight"><span className="pricing-label">AUTOMATIC CART SAVINGS</span><h2>Course bundle</h2><p className="pricing-price">10–20% <small>bundle discount</small></p><p>Build a learning set that connects ideas across topics.</p><ul><li><Check size={15} /> 10% off 2 courses</li><li><Check size={15} /> 20% off 3 or more</li><li><Check size={15} /> Discount calculated in your cart</li></ul><Link className="button button-primary" href="/courses">Explore course bundles <ArrowRight size={15} /></Link></article>
      <article className="pricing-card"><span className="pricing-label">ALL ACCESS</span><h2>Membership</h2><p className="pricing-price">No active plan</p><p>Membership access will only be offered with a published price and clear duration.</p><ul><li><Check size={15} /> Course and note access rules</li><li><Check size={15} /> Membership status visible to you</li><li><Check size={15} /> No recurring charge enabled</li></ul><Link className="button button-outline" href="/help">Ask about membership <ArrowRight size={15} /></Link></article>
    </div>
    <p className="pricing-footnote"><LockKeyhole size={14} /> Checkout is disabled until a provider is configured and all payment verification runs on the server. <Link href="/refund-policy">Refund policy</Link></p>
  </div></div>;
}
