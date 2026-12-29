import { cn } from "~/lib/utils";

// An event's flyer blurred into a glow behind its details. Sits behind the
// content of the nearest `isolate` ancestor.
export function FlyerBackdrop({ src, className }: { src: string; className?: string }) {
  return (
    <div aria-hidden className={cn("inset-0 -z-10 overflow-hidden pointer-events-none", className)}>
      <img src={src} alt="" className="size-full object-cover scale-125 blur-3xl saturate-150 opacity-25 dark:opacity-30" />
    </div>
  );
}
