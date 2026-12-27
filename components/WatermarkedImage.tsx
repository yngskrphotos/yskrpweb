"use client";

import type { ImgHTMLAttributes } from "react";

type WatermarkedImageProps =
  ImgHTMLAttributes<HTMLImageElement> & {
    wrapperClassName?: string;
    watermark?: boolean;
  };

export default function WatermarkedImage({
  wrapperClassName = "relative",
  watermark = true,
  className = "",
  alt = "",
  ...props
}: WatermarkedImageProps) {
  return (
    <span
      className={`protected-photo ${
        watermark ? "watermarked-photo" : ""
      } ${wrapperClassName}`}
      onContextMenu={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
    >
      <img
        {...props}
        alt={alt}
        draggable={false}
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        className={`protected-image ${className}`}
      />
    </span>
  );
}
