"use client";

import dynamic from "next/dynamic";

const ColdChainVaultScroll = dynamic(() => import("./ColdChainVaultScroll"), { ssr: false });

export default function ColdChainVaultWrapper() {
  return <ColdChainVaultScroll />;
}
