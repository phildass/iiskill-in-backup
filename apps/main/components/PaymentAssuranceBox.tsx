/**
 * PaymentAssuranceBox
 *
 * Displays the "Payment Assurance & Instant Access Policy" on the
 * Register and Checkout pages. Stateless — no auth or DB calls.
 */
export default function PaymentAssuranceBox() {
  return (
    <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-900">
      <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
        💳 Payment Assurance &amp; Instant Access Policy
      </h3>
      <p className="mb-3 text-blue-800">
        Your learning is our priority. In the rare event of a technical error after
        a successful payment where your course authorization is delayed:
      </p>
      <ul className="space-y-2.5">
        <li className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 text-base">⚡</span>
          <span>
            <strong>Instant 24-Hour Pass:</strong> You will be granted immediate
            24-hour free admission to your chosen PAID App. Our backend automatically
            verifies your name and selected course to trigger this temporary access.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 text-base">🔄</span>
          <span>
            <strong>Authorization Window:</strong> This 24-hour period allows time
            for the payment gateway (Razorpay) to process your refund if the
            transaction failed on their end, or for the funds to reach us.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 text-base">✅</span>
          <span>
            <strong>Activation:</strong> Once the payment is confirmed in our
            system, your access will be extended to a full 12-month subscription.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 text-base">🔍</span>
          <span>
            <strong>Resolution:</strong> If the payment is refunded to you or
            remains unreceived after 24 hours, the temporary access will be
            removed and you will be invited to re-initiate the payment.
          </span>
        </li>
      </ul>
    </div>
  );
}
