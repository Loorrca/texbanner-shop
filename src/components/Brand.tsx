import Image from "next/image";
import colour from "../../public/images/logo-texbanner-header.webp";
import white from "../../public/images/logo-texbanner-header-white.webp";

/**
 * Tex Banner logo: the banner mark with the TEX / BANNER wordmark.
 *
 * The rule and the "DRAPEAUX • FANIONS…" tagline of the full logo are left out here: at header
 * size they are a few pixels tall and unreadable, and they are French only, which the Arabic
 * pages would show too. The full logo (public/images/logo-texbanner.webp) is used where there is
 * room for it — the maintenance page, the social preview image, the schema.org markup.
 *
 * `onDark` is the version for the navy footer: BANNER turns white, the banner mark keeps its navy
 * (a shade lighter, with a thin light outline so it stands off the background), the red is unchanged.
 */
export function Brand({
  size = "md",
  onDark = false,
  priority = false,
  className,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  onDark?: boolean;
  priority?: boolean;
  /** Responsive height as utility classes (e.g. "h-14 lg:h-[72px] w-auto"); replaces `size`. */
  className?: string;
}) {
  const height = { sm: 44, md: 56, lg: 88, xl: 72 }[size];
  return (
    <Image
      src={onDark ? white : colour}
      alt="Tex Banner — تاكس بانر"
      height={height}
      style={className ? undefined : { width: "auto", height }}
      className={className}
      priority={priority}
    />
  );
}
