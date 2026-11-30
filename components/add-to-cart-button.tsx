"use client";

import { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";

export type CartCourse = { slug: string; title: string; price_cents: number };
const CART_KEY = "techorbit-cart";

export function AddToCartButton({ course }: { course: CartCourse }) {
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  function addCourse() {
    let cart: CartCourse[];
    try {
      const saved = window.localStorage.getItem(CART_KEY);
      cart = saved ? JSON.parse(saved) as CartCourse[] : [];
      if (!Array.isArray(cart) || cart.some((item) => typeof item?.slug !== "string")) {
        setError("Saved cart data is invalid. Clear site storage and try again.");
        return;
      }
    } catch (reason) {
      setError(reason instanceof Error ? "Cart storage is unavailable in this browser." : "Saved cart data could not be read.");
      return;
    }
    if (!cart.some((item) => item.slug === course.slug)) cart.push(course);
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.dispatchEvent(new Event("techorbit-cart-updated"));
      setAdded(true);
      setError("");
    } catch {
      setError("Your browser could not save the cart. Check available site storage.");
    }
  }

  return <span className="add-cart-wrap"><button className="button button-outline" type="button" onClick={addCourse}>{added ? <><Check size={16} /> Added to cart</> : <><ShoppingCart size={16} /> Add to cart</>}</button>{error && <span role="alert">{error}</span>}</span>;
}
