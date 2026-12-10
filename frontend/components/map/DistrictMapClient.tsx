"use client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import type { Alerta } from "@/lib/alerts/rules";
import type { Nivel } from "@/lib/engine/types";
import { NIVEL_COLOR, NIVEL_LABEL, type Mes } from "@/lib/labels";

type Props = { ubigeo: string; distrito: string; provincia: string };
export type ConteoDistrito = Record<string, { riesgo: number; protegidas: number }>;

export interface DistrictMapProps {
  mes: Mes;
  alertas: Alerta[];
  conteos?: ConteoDistrito;
  alto?: number | string;
  conMosaicos?: boolean;
  resaltar?: string; // ubigeo a resaltar (la MYPE de la mesa)
  seleccionado?: string | null;
  provinciaFoco?: string | null;
  onSeleccionar?: (ubigeo: string) => void;
}

function Encuadre({ datos }: { datos: FeatureCollection | null }) {
  const map = useMap();
  useEffect(() => {
    if (!datos) return;
    const b = L.geoJSON(datos).getBounds();
    if (b.isValid()) map.fitBounds(b, { padding: [10, 10] });
  }, [datos, map]);
  return null;
}

export default function DistrictMapClient({
  mes,
  alertas,
  conteos = {},
  alto = 520,
  conMosaicos = true,
  resaltar,
  seleccionado,
  provinciaFoco,
  onSeleccionar,
}: DistrictMapProps) {
  const [geo, setGeo] = useState<FeatureCollection<Geometry, Props> | null>(null);
  const [error, setError] = useState(false);
  const capa = useRef<L.GeoJSON | null>(null);
  const actual = useRef({ mes, alertas, conteos, resaltar, seleccionado, provinciaFoco, onSeleccionar });
  actual.current = { mes, alertas, conteos, resaltar, seleccionado, provinciaFoco, onSeleccionar };

  useEffect(() => {
    fetch("/geo/cusco-distritos.geojson")
      .then((r) => r.json())
      .then(setGeo)
      .catch(() => setError(true));
  }, []);

  const nivelDe = (ubigeo: string): Nivel => {
    const a = actual.current.alertas.find((x) => x.ubigeo === ubigeo);
    return a ? a[`nivel_${actual.current.mes}`] : "verde";
  };

  const estilo = (f?: Feature<Geometry, Props>): L.PathOptions => {
    const ub = f?.properties.ubigeo ?? "";
    const elegido = ub === actual.current.seleccionado;
    const destacado = elegido || ub === actual.current.resaltar;
    const fuera = !!actual.current.provinciaFoco && f?.properties.provincia !== actual.current.provinciaFoco;
    return {
      fillColor: NIVEL_COLOR[nivelDe(ub)],
      fillOpacity: fuera ? 0.18 : elegido ? 0.92 : 0.74,
      color: destacado ? "#14201A" : "#ffffff",
      weight: elegido ? 3.5 : destacado ? 2.5 : 0.8,
    };
  };

  // Recolorear sin recrear las capas (permite la transición CSS del relleno).
  useEffect(() => {
    capa.current?.setStyle((f) => estilo(f as Feature<Geometry, Props>));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mes, alertas, resaltar, seleccionado, provinciaFoco]);

  const alEntrar = (f: Feature<Geometry, Props>, layer: L.Layer) => {
    (layer as L.Path).bindTooltip(
      () => {
        const p = f.properties;
        const n = nivelDe(p.ubigeo);
        const c = actual.current.conteos[p.ubigeo] ?? { riesgo: 0, protegidas: 0 };
        return `<div style="min-width:170px">
          <div style="font-weight:700;font-size:14px">${p.distrito}</div>
          <div style="color:#57534e;font-size:12px">${p.provincia} · ubigeo ${p.ubigeo}</div>
          <div style="margin-top:4px;font-weight:600;color:${NIVEL_COLOR[n]}">● Alerta ${NIVEL_LABEL[n]}</div>
          <div style="font-size:12px">MYPE en riesgo (cartera demo): <b>${n === "verde" ? 0 : c.riesgo}</b></div>
          <div style="font-size:12px">MYPE protegidas: <b>${c.protegidas}</b></div>
        </div>`;
      },
      { sticky: true, direction: "top", opacity: 0.97 },
    );
    layer.on({
      mouseover: (e) => (e.target as L.Path).setStyle({ weight: 2.5, color: "#1c1917" }),
      mouseout: (e) => (e.target as L.Path).setStyle(estilo(f)),
      click: () => actual.current.onSeleccionar?.(f.properties.ubigeo),
    });
  };

  if (error) {
    return <div className="flex items-center justify-center rounded-xl bg-andino-wash text-tinta-tenue" style={{ height: alto }}>No se pudo cargar el mapa.</div>;
  }

  return (
    <div data-guia="mapa" className="overflow-hidden rounded-xl border border-linea" style={{ height: alto }}>
      <MapContainer
        center={[-13.8, -72.0]}
        zoom={7}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%", background: "#EEF2EE" }}
        attributionControl={conMosaicos}
      >
        {conMosaicos && (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            opacity={0.45}
          />
        )}
        {geo && (
          <GeoJSON
            ref={(r) => {
              capa.current = r;
            }}
            data={geo}
            style={(f) => estilo(f as Feature<Geometry, Props>)}
            onEachFeature={alEntrar}
          />
        )}
        <Encuadre datos={geo} />
      </MapContainer>
    </div>
  );
}
