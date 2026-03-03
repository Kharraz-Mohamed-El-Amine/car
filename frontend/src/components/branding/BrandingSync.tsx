import { useEffect } from "react";
import { useStore } from "@/stores/useStore";
import { applyBrandingToRoot } from "@/lib/branding";

/** Keeps CSS theme variables in sync with Admin settings (logo handled by components). */
const BrandingSync = () => {
  const settings = useStore((s) => s.settings);

  useEffect(() => {
    applyBrandingToRoot({
      primaryColor: settings.primaryColor,
      secondaryColor: settings.secondaryColor,
    });
  }, [settings.primaryColor, settings.secondaryColor]);

  return null;
};

export default BrandingSync;
