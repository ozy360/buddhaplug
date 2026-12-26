"use client";

import { MessageCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { waLink } from "@/lib/whatsapp";
import { useSettings } from "./providers";

type Props = Omit<ComponentProps<typeof Button>, "asChild" | "onClick"> & {
  message: string;
  icon?: boolean;
  onSent?: () => void;
};

/**
 * A real link to wa.me (works without JavaScript and opens the WhatsApp app on phones).
 */
export function WhatsAppButton({ message, icon = true, onSent, children, variant = "default", ...props }: Props) {
  const settings = useSettings();
  return (
    <Button asChild variant={variant} {...props}>
      <a
        href={waLink(settings.whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onSent?.()}
      >
        {icon && <MessageCircle aria-hidden />}
        {children}
        <span className="sr-only"> (opens WhatsApp)</span>
      </a>
    </Button>
  );
}
