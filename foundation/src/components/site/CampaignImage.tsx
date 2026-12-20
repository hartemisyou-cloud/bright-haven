import { useSyncExternalStore, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";
import { isUnavailableCampaignImage } from "@/lib/campaign-media";
import { cn } from "@/lib/utils";

const failed = new Set<string>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** One browser-session failure cache shared by covers, galleries and organizer portraits. */
export function CampaignImage({ src, alt, className, onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const unavailable = useSyncExternalStore(subscribe,
    () => isUnavailableCampaignImage(src) || (typeof src === "string" && failed.has(src)),
    () => isUnavailableCampaignImage(src));
  if (unavailable) return (
    <div role="img" aria-label={`${alt || "Campaign photo"} — photo unavailable`}
      className={cn("flex min-h-5 items-center justify-center bg-muted text-muted-foreground", className)}>
      <ImageOff aria-hidden="true" className="h-5 w-5 shrink-0" />
    </div>
  );
  return <img {...props} src={src} alt={alt} className={className} onError={(event) => {
    if (typeof src === "string") failed.add(src);
    listeners.forEach((listener) => listener());
    onError?.(event);
  }} />;
}