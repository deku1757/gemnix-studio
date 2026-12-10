
"use client";

import { useRef, useState, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";
import { ArrowRight, Check } from "lucide-react";

import { cn } from "@/lib/utils";

interface SlideToConfirmProps {
  label?: string;
  confirmingLabel?: string;
  doneLabel?: string;
  disabled?: boolean;
  className?: string;
  resetAfter?: number | null;
  onConfirm: () => void;
}

export default function SlideToConfirm({
  label = "SLIDE TO CONTACT",
  confirmingLabel = "OPENING WHATSAPP...",
  doneLabel = "WHATSAPP OPENED",
  disabled = false,
  className,
  resetAfter = 1800,
  onConfirm,
}: SlideToConfirmProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const [maxDrag, setMaxDrag] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  const x = useMotionValue(0);

  const progress = useTransform(
    x,
    [0, Math.max(maxDrag, 1)],
    [0, 1]
  );

  useEffect(() => {
    const updateSize = () => {
      if (!trackRef.current) return;

      const trackWidth =
        trackRef.current.getBoundingClientRect().width;

      setMaxDrag(Math.max(0, trackWidth - 64));
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);

    if (trackRef.current) {
      observer.observe(trackRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!confirmed || resetAfter === null) return;

    const timer = window.setTimeout(() => {
      setConfirmed(false);

      animate(x, 0, {
        type: "spring",
        stiffness: 350,
        damping: 28,
      });
    }, resetAfter);

    return () => window.clearTimeout(timer);
  }, [confirmed, resetAfter, x]);

  const handleConfirm = () => {
    if (disabled || confirmed || maxDrag <= 0) return;

    setConfirmed(true);
    onConfirm();
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number } }
  ) => {
    if (disabled || confirmed) {
      animate(x, 0);
      return;
    }

    if (info.offset.x >= maxDrag * 0.82) {
      animate(x, maxDrag, {
        type: "spring",
        stiffness: 400,
        damping: 30,
      });

      handleConfirm();
    } else {
      animate(x, 0, {
        type: "spring",
        stiffness: 350,
        damping: 28,
      });
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (
      (event.key === "Enter" || event.key === " ") &&
      !disabled &&
      !confirmed
    ) {
      event.preventDefault();

      animate(x, maxDrag, {
        type: "spring",
        stiffness: 400,
        damping: 30,
      });

      handleConfirm();
    }
  };

  return (
    <div
      ref={trackRef}
      className={cn("gemnix-contact-slider", className)}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={confirmed ? 100 : 0}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
    >
      <motion.div
        className="gemnix-slider-fill"
        style={{ scaleX: progress }}
      />

      <span className="gemnix-slider-label">
        {confirmed ? doneLabel : label}
      </span>

      <motion.div
        drag={disabled || confirmed ? false : "x"}
        dragConstraints={{
          left: 0,
          right: maxDrag,
        }}
        dragElastic={0}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="gemnix-slider-handle"
        whileTap={!disabled && !confirmed ? { scale: 0.94 } : undefined}
      >
        {confirmed ? (
          <Check size={21} />
        ) : (
          <ArrowRight size={21} />
        )}
      </motion.div>
    </div>
  );
}
