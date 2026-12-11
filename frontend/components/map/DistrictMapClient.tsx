"use client";
// Mapa de distritos de Cusco (GeoJSON local con procedencia y licencia en /geo/FUENTE.md).
// Componente cliente sin SSR. Sin mosaicos: fondo liso (funciona sin internet).
import type { Feature, FeatureCollection, Geometry } from "geojson";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";

type Props = { ubigeo: string; distrito: string; provincia: string };

export interface DistrictMapProps {
  colorDe: (ubigeo: string) => string;
  tooltipDe: (p: Props) => string;
  alto?: number | string;
  conMosaicos?: boolean;
  seleccionado?: string | null;
  provinciaFoco?: string | null;
  onSeleccionar?: (ubigeo: string) => void;
  version?: string;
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

export default function DistrictMapClient({ colorDe, tooltipDe, alto = 520, conMosaicos = false, seleccionado, provinciaFoco, onSeleccionar, version }: DistrictMapProps) {
  const [geo, setGeo] = useState<FeatureCollection<Geometry, Props> | null>(null);
  const [error, setError] = useState(false);
  const capa = useRef<L.GeoJSON | null>(null);
  const actual = useRef({ colorDe, tooltipDe, seleccionado, provinciaFoco, onSeleccionar });
  actual.current = { colorDe, tooltipDe, seleccionado, provinciaFoco, onSeleccionar };

  useEffect(() => {
    fetch("/geo/cusco-distritos.geojson")
      .then((r) => r.json())
      .then(setGeo)
      .catch(() => setError(true));
  }, []);

  const estilo = (f?: Feature<Geometry, Props>): L.PathOptions => {
    const ub = f?.properties.ubigeo ?? "";
    const elegido = ub === actual.current.seleccionado;
    const fuera = !!actual.current.provinciaFoco && f?.properties.provincia !== actual.current.provinciaFoco;
    return {
      fillColor: actual.current.colorDe(ub),
      fillOpacity: fuera ? 0.15 : elegido ? 0.95 : 0.8,
      color: elegido ? "#14201A" : "#ffffff",
      weight: elegido ? 3 : 0.8,
    };
  };

  useEffect(() => {
    capa.current?.setStyle((f) => estilo(f as Feature<Geometry, Props>));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, seleccionado, provinciaFoco]);

  const alEntrar = (f: Feature<Geometry, Props>, layer: L.Layer) => {
    (layer as L.Path).bindTooltip(() => actual.current.tooltipDe(f.properties), { sticky: true, direction: "top", opacity: 0.97 });
    layer.on({
      mouseover: (e) => (e.target as L.Path).setStyle({ weight: 2.5, color: "#14201A" }),
      mouseout: (e) => (e.target as L.Path).setStyle(estilo(f)),
      click: () => actual.current.onSeleccionar?.(f.properties.ubigeo),
    });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center rounded-xl bg-andino-wash text-tinta-tenue" style={{ height: alto }}>
        No se pudo cargar el mapa.
      </div>
    );
  }

  return (
    <div data-guia="mapa" className="overflow-hidden rounded-xl border border-linea" style={{ height: alto }}>
      <MapContainer center={[-13.8, -72.0]} zoom={7} scrollWheelZoom={false} style={{ height: "100%", width: "100%", background: "#EEF2EE" }} attributionControl={conMosaicos}>
        {conMosaicos && (
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" opacity={0.45} />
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
