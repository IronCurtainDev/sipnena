import { IctWhatsappIcon } from "./ict-whatsapp-icon";
import type { IctStrings } from "./strings";

interface IctStickyWhatsappProps {
  t: IctStrings;
}

export function IctStickyWhatsapp({ t }: IctStickyWhatsappProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-4 md:hidden">
      <a
        href={t.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--ict-whatsapp)] px-5 text-base font-extrabold text-[var(--ict-whatsapp-ink)] shadow-[0_12px_32px_rgb(0_0_0/0.4)]"
        data-testid="ict-sticky-whatsapp"
      >
        <IctWhatsappIcon className="size-6" />
        {t.stickyJoin}
      </a>
    </div>
  );
}
