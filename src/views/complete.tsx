"use client";
import { useEffect, useState } from "react";
import { saveOrderRef, useCart } from "@/store/cart";
import { fetchOrder } from "./order-api";

// Landing page after a payment method that redirects (3-D Secure, some wallets and bank methods).
export default function CheckoutComplete() {
  const cart = useCart();
  const [msg, setMsg] = useState("Confirming your payment...");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const token = q.get("t") ?? "";
    const status = q.get("redirect_status");
    if (!token) {
      window.location.replace("/");
      return;
    }
    if (status === "failed") {
      setMsg("Your payment did not go through. Your cart is still saved, so you can try again.");
      return;
    }
    fetchOrder(token).then((o) => {
      if (!o) {
        setMsg("We could not find your order. If you were charged, email us and we will sort it out.");
        return;
      }
      saveOrderRef({ token, number: o.number, step: 0, stage: "offer" });
      try {
        window.sessionStorage.removeItem("mx-pending-order");
      } catch {
        /* ignore */
      }
      cart.clear();
      window.location.replace(o.status === "paid" && o.plan.length > 0 ? "/offer" : "/thank-you");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <main className="mx-page">
      <div className="mx-wrap mx-prose">
        <h1>{msg}</h1>
        {msg.startsWith("Your payment did not") && <p><a href="/checkout" className="mx-btn">Back to checkout</a></p>}
      </div>
    </main>
  );
}
