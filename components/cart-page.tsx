"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, ShoppingCart, Trash2 } from "lucide-react";
import type { CartCourse } from "@/components/add-to-cart-button";

const CART_KEY = "techorbit-cart";

export function CartPage({ checkout = false }: { checkout?: boolean }) {
  const [items, setItems] = useState<CartCourse[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    function loadCart() {
      try {
        const saved = window.localStorage.getItem(CART_KEY);
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(parsed) || parsed.some((item) =>
          typeof item?.slug !== "string" || typeof item?.title !== "string" || !Number.isInteger(item?.price_cents) || item.price_cents < 0
        )) throw new Error("Saved cart data is invalid.");
        setItems(parsed as CartCourse[]);
        setError("");
      } catch {
        setError("Your saved cart could not be read. Clear site storage and add your courses again.");
      }
    }
    loadCart();
    window.addEventListener("storage", loadCart);
    window.addEventListener("techorbit-cart-updated", loadCart);
    return () => {
      window.removeEventListener("storage", loadCart);
      window.removeEventListener("techorbit-cart-updated", loadCart);
    };
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price_cents, 0), [items]);
  const discountRate = items.length >= 3 ? 0.2 : items.length === 2 ? 0.1 : 0;
  const discount = Math.round(subtotal * discountRate);
  const total = subtotal - discount;

  function remove(slug: string) {
    const updated = items.filter((item) => item.slug !== slug);
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(updated));
      setItems(updated);
      setError("");
      window.dispatchEvent(new Event("techorbit-cart-updated"));
    } catch {
      setError("Your browser could not update the cart. Check available site storage.");
    }
  }

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-intro"><div className="eyebrow">{checkout ? "REVIEW YOUR ORDER" : "YOUR CART"}</div><h1>{checkout ? "A clear total, before anything else." : "Your learning, in one place."}</h1><p>{checkout ? "Review the course list and bundle discount. Payments are not enabled in this deployment." : "Courses you add are saved in this browser."}</p></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {!items.length ? (
          <div className="library-empty"><span className="empty-icon"><ShoppingCart size={22} /></span><h2>Your cart is empty.</h2><p>Explore a learning path and add a course to compare your options.</p><Link className="button button-primary" href="/courses">Browse courses <ArrowRight size={16} /></Link></div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items" aria-label="Courses in your cart">
              {items.map((item) => <article className="cart-item" key={item.slug}><span><b>{item.title}</b><small>Single course · digital access</small></span><strong>₹{(item.price_cents / 100).toLocaleString("en-IN")}</strong><button className="cart-remove" type="button" onClick={() => remove(item.slug)} aria-label={`Remove ${item.title}`}><Trash2 size={16} /></button></article>)}
              <Link className="text-link" href="/courses"><ArrowLeft size={15} /> Continue exploring</Link>
            </section>
            <aside className="cart-summary"><h2>Order summary</h2><div><span>Subtotal</span><b>₹{(subtotal / 100).toLocaleString("en-IN")}</b></div>{discount > 0 && <div><span>Bundle savings ({Math.round(discountRate * 100)}%)</span><b>−₹{(discount / 100).toLocaleString("en-IN")}</b></div>}<div><span>Tax</span><b>Calculated before any live checkout</b></div><div className="cart-total"><span>Estimated total</span><b>₹{(total / 100).toLocaleString("en-IN")}</b></div>{checkout ? <><p className="checkout-disabled-note"><LockKeyhole size={15} /> Checkout is unavailable until a payment provider and server-side verification are configured.</p><button className="button button-primary cart-checkout" type="button" disabled>Payments not configured</button><Link className="text-link" href="/help">Contact support <ArrowRight size={14} /></Link></> : <Link className="button button-primary cart-checkout" href="/checkout">Review checkout <ArrowRight size={16} /></Link>}</aside>
          </div>
        )}
      </div>
    </div>
  );
}
