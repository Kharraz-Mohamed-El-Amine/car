import { Car } from "lucide-react";
import { useStore } from "@/stores/useStore";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  logoClassName?: string;
  nameClassName?: string;
  showName?: boolean;
  size?: "sm" | "md";
};

const BrandMark = ({
  className,
  logoClassName,
  nameClassName,
  showName = true,
  size = "md",
}: BrandMarkProps) => {
  const settings = useStore((s) => s.settings);

  const boxSize = size === "sm" ? "w-8 h-8" : "w-10 h-10";
  const iconSize = size === "sm" ? "h-5 w-5" : "h-6 w-6";
  const nameSize = size === "sm" ? "text-base" : "text-xl";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {settings.logo ? (
        <img
          src={settings.logo}
          alt={`${settings.companyName} logo`}
          className={cn("h-10 w-auto object-contain", size === "sm" && "h-8", logoClassName)}
          loading="eager"
        />
      ) : (
        <span className={cn(
          "font-heading font-black tracking-wider",
          size === "sm" ? "text-sm" : "text-lg",
          logoClassName
        )}
          style={{ letterSpacing: '2px' }}
        >
          ELITE CAR
        </span>
      )}

      {showName && (
        <span className={cn(nameSize, "font-heading font-bold", nameClassName)}>
          {settings.companyName}
        </span>
      )}
    </div>
  );
};

export default BrandMark;
