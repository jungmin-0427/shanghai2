"use client";

import NextLink from "next/link";
import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export default function AppLink(props: Props) {
  // Toss serves exported HTML, without a Next.js server to resolve RSC requests.
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    return <a {...props} />;
  }
  return <NextLink {...props} />;
}
