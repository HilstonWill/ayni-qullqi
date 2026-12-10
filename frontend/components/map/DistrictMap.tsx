"use client";
import dynamic from "next/dynamic";
import type { DistrictMapProps } from "./DistrictMapClient";

// Leaflet usa `window`: se carga solo en el navegador.
const Cliente = dynamic(() => import("./DistrictMapClient"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[300px] animate-pulse rounded-xl bg-arena-dark" />,
});

export function DistrictMap(props: DistrictMapProps) {
  return <Cliente {...props} />;
}
