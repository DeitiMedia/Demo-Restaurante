"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "../../lib/supabaseClient";

const COLORS = {
  bg: "#1B1310",
  card: "#F7F1E8",
  ink: "#241812",
  cream: "#F2E9DD",
  brass: "#B8763E",
  wineLight: "#9C4444",
  line: "#3A2C22",
};

function StatusPill({ status }) {
  const map = {
    pendiente: { bg: "rgba(184,118,62,0.15)", fg: COLORS.brass, label: "Pendiente" },
    confirmada: { bg: "rgba(90,120,80,0.18)", fg: "#6E8F5C", label: "Confirmada" },
    rechazada: { bg: "rgba(122,46,46,0.15)", fg: COLORS.wineLight, label: "Rechazada" },
  };
  const s = map[status] || map.pendiente;
  return (
    <span
      style={{
        background: s.bg,
        color: s.fg,
        fontFamily: "Inter, sans-serif",
        fontSize: 12,
        fontWeight: 600,
        padding: "4px 10px",
        borderRadius: 999,
        letterSpacing: "0.01em",
      }}
    >
      {s.label}
    </span>
  );
}

function SectionLabel({ text }) {
  return (
    <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: "#8C7C69", fontWeight: 600, margin: "24px 0 10px" }}>
      {text}
    </p>
  );
}

function smallBtn(primary) {
  return {
    fontFamily: "Inter, sans-serif",
    fontSize: 13,
    fontWeight: 600,
    padding: "8px 14px",
    borderRadius: 7,
    border: primary ? "none" : `1px solid ${COLORS.wineLight}`,
    background: primary ? COLORS.brass : "transparent",
    color: primary ? COLORS.ink : COLORS.wineLight,
    cursor: "pointer",
  };
}

function ReservaCard({ r, onConfirmar, onRechazar }) {
  return (
    <div
      style={{
        background: COLORS.card,
        borderRadius: 10,
        padding: "16px 18px",
        marginBottom: 10,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <span style={{ fontFamily: "Fraunces, serif", fontSize: 17, color: COLORS.ink }}>{r.nombre}</span>
          <StatusPill status={r.status} />
        </div>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "#5C4E3F", margin: 0 }}>
          {r.fecha} · {r.hora} · {r.personas} {r.personas === 1 ? "persona" : "personas"} · {r.telefono}
        </p>
      </div>
      {r.status === "pendiente" && (
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onRechazar} style={smallBtn(false)}>
            Rechazar
          </button>
          <button onClick={onConfirmar} style={smallBtn(true)}>
            Confirmar
          </button>
        </div>
      )}
    </div>
  );
}

export default function StaffPage() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    const { data } = await supabase
      .from("reservas")
      .select("*")
      .order("fecha", { ascending: true })
      .order("hora", { ascending: true });
    setReservas(data || []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();

    const channel = supabase
      .channel("reservas-cambios")
      .on("postgres_changes", { event: "*", schema: "public", table: "reservas" }, () => {
        cargar();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cargar]);

  const cambiarEstado = async (id, status) => {
    setReservas((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    await supabase.from("reservas").update({ status }).eq("id", id);
  };

  const pendientes = reservas.filter((r) => r.status === "pendiente");
  const resto = reservas.filter((r) => r.status !== "pendiente");

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg }}>
      <div style={{ padding: "32px 20px 56px", maxWidth: 640, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: COLORS.brass, fontWeight: 600, marginBottom: 6 }}>
            Panel del equipo
          </p>
          <h1 style={{ fontFamily: "Fraunces, serif", fontSize: 28, color: COLORS.cream, margin: 0 }}>
            Reservas de hoy y próximas
          </h1>
        </div>

        {cargando ? (
          <p style={{ textAlign: "center", color: "#8C7C69", fontFamily: "Inter, sans-serif", padding: 40 }}>
            Cargando reservas…
          </p>
        ) : (
          <>
            {reservas.length === 0 && (
              <div
                style={{
                  border: `1px dashed ${COLORS.line}`,
                  borderRadius: 10,
                  padding: "32px 20px",
                  textAlign: "center",
                  fontFamily: "Inter, sans-serif",
                  color: "#8C7C69",
                  fontSize: 14,
                }}
              >
                Todavía no ha entrado ninguna reserva. En cuanto un cliente reserve desde la web, aparecerá aquí al instante.
              </div>
            )}

            {pendientes.length > 0 && (
              <>
                <SectionLabel text={`Pendientes de confirmar (${pendientes.length})`} />
                {pendientes.map((r) => (
                  <ReservaCard
                    key={r.id}
                    r={r}
                    onConfirmar={() => cambiarEstado(r.id, "confirmada")}
                    onRechazar={() => cambiarEstado(r.id, "rechazada")}
                  />
                ))}
              </>
            )}

            {resto.length > 0 && (
              <>
                <SectionLabel text="Resueltas" />
                {resto.map((r) => (
                  <ReservaCard key={r.id} r={r} />
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
