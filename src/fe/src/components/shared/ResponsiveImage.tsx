import type { ComponentProps } from "react";
import type { ResponsiveImage as ImageSource } from "@/types/ui";

export function ResponsiveImage({
  image,
  ...props
}: Omit<ComponentProps<"img">, "src" | "srcSet" | "alt"> & {
  image: ImageSource;
}) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={image.mobile} />
      <img
        src={image.desktop}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        {...props}
      />
    </picture>
  );
}
