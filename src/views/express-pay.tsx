"use client";
import { Elements, ExpressCheckoutElement, useElements, useStripe } from "@stripe/react-stripe-js";
import type { StripeExpressCheckoutElementConfirmEvent } from "@stripe/stripe-js";
import { useEffect, useMemo, useState } from "react";
import { summarize, type Line } from "@/store/cart";
import { appearance, createIntent, expressButtonOptions, expressClickOptions, finishOrder, returnUrl, stripePromise } from "./pay";

type Props = { lines: Line[]; code?: string; protect?: boolean; clearCart?: () => void; label?: string };

/** Apple Pay / Google Pay / Link buttons that buy the given lines right away. Hidden when the device has none of them. */
export function ExpressPay({ lines, code = "", protect = false, clearCart, label = "Express checkout" }: Props) {
  const sum = summarize(lines, code, protect);
  const amount = Math.round(sum.total * 100);
  const options = useMemo(
    () => ({ mode: "payment" as const, amount: Math.max(amount, 50), currency: "usd", setupFutureUsage: "off_session" as const, paymentMethodTypes: ["card"], appearance }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  if (!stripePromise || amount < 50) return null;
  return (
    <Elements stripe={stripePromise} options={options}>
      <ExpressInner lines={lines} code={code} protect={protect} clearCart={clearCart} amount={amount} label={label} shipping={sum.shipping} />
    </Elements>
  );
}

function ExpressInner({ lines, code, protect, clearCart, amount, label, shipping }: Required<Omit<Props, "clearCart">> & { clearCart?: () => void; amount: number; shipping: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (elements) elements.update({ amount });
  }, [elements, amount]);

  async function onConfirm(ev: StripeExpressCheckoutElementConfirmEvent) {
    if (!stripe || !elements) return;
    setError("");
    try {
      const { error: submitError } = await elements.submit();
      if (submitError) throw new Error(submitError.message ?? "Please check your details.");
      const intent = await createIntent({ lines, code, protect, email: ev.billingDetails?.email ?? undefined, amount });
      const { error: payError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret: intent.clientSecret,
        confirmParams: { return_url: returnUrl(intent.token) },
        redirect: "if_required",
      });
      if (payError) throw new Error(payError.message ?? "Your payment did not go through.");
      if (paymentIntent && (paymentIntent.status === "succeeded" || paymentIntent.status === "processing")) finishOrder(intent, clearCart);
      else throw new Error("Your payment was not completed. Please try again.");
    } catch (err) {
      ev.paymentFailed({ reason: "fail" });
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <div className="mx-xpay" style={{ display: ready ? undefined : "none" }}>
      {label && <span className="mx-xpay-label">{label}</span>}
      <ExpressCheckoutElement
        options={{ ...expressButtonOptions, buttonHeight: 48 }}
        onReady={(e) => setReady(Boolean(e.availablePaymentMethods))}
        onClick={(ev) => ev.resolve(expressClickOptions(shipping))}
        onConfirm={onConfirm}
      />
      {error && <p className="mx-err" role="alert">{error}</p>}
    </div>
  );
}
