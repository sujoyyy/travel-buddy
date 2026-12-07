import React from "react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="py-10 px-6 rounded-xl bg-white border border-border-warm">
      <div className="flex items-start gap-3">
        {icon && <div className="text-forest mt-0.5 shrink-0">{icon}</div>}
        <div>
          <h3 className="text-base font-semibold text-navy">{title}</h3>
          <p className="text-sm text-[#53727E] max-w-md mt-1 leading-relaxed">
            {description}
          </p>
          {actionLabel && (actionHref || onAction) && (
            <div className="mt-4">
              <Button href={actionHref} onClick={onAction} variant="primary" size="md">
                {actionLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
