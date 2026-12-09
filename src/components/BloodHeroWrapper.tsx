"use client";

import dynamic from "next/dynamic";

const BloodHeroScroll = dynamic(() => import("./BloodHeroScroll"), { ssr: false });

export default function BloodHeroWrapper() {
  return <BloodHeroScroll />;
}
