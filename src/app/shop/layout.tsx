import type { ReactNode } from "react";

import { ExitIntentPopup } from "@/components/store/ExitIntentPopup";
import { FloatingCart } from "@/components/store/FloatingCart";
import { OfferBanner } from "@/components/store/OfferBanner";
import { SocialProof } from "@/components/store/SocialProof";
import { StoreProviders } from "@/components/store/StoreProviders";
import { TimedOfferPopup } from "@/components/store/TimedOfferPopup";

/** Everything under /shop shares the cart, offer banner and popups. Settings: src/config/store.ts. */
export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <StoreProviders>
      <div className="relative min-h-screen bg-background text-foreground">
        <OfferBanner />
        {children}
        <FloatingCart />
        <SocialProof />
        <ExitIntentPopup />
        <TimedOfferPopup />
      </div>
    </StoreProviders>
  );
}
