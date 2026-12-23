"use client";

import NextLink from "next/link";
import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; replace?: boolean };

export default function AppLink({ replace, ...props }: Props) {
  // Toss serves exported HTML, without a Next.js server to resolve RSC requests.
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    return <a {...props} />;
  }
  return <NextLink {...props} replace={replace} />;
}
