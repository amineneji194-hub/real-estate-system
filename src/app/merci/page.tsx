import type { Metadata } from "next";

import { ThankYouContent } from "@/components/lead-form/thank-you-content";

export const metadata: Metadata = {
  title: "Votre estimation est confirmée",
  description:
    "Votre demande d'estimation a bien été enregistrée. Un expert de votre secteur vous contacte sous 24 heures.",
  // A confirmation page has no search value and must never be indexed.
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return <ThankYouContent />;
}
