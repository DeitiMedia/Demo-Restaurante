"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const COLORS = {
  bg: "#1B1310",
  surface: "#241A15",
  ink: "#241812",
  cream: "#F2E9DD",
  brass: "#B8763E",
  brassLight: "#D4A05F",
  wineLight: "#9C4444",
  line: "#3A2C22",
};

const SLOTS = ["13:00", "13:30", "14:00", "14:30", "20:00", "20:30", "21:00", "21:30", "22:00"];

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  background: COLORS.surface,
  border: `1px solid ${COLORS.line}`,
  borderRadius: 8,
  padding: "11px 12px",
  color: COLORS.cream,
  fontFamily: "Inter, sans-serif",
  fontSize: 14,
  outline: "none",
};

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <label style={{ display: "block", fontFamily: "Inter, sans-serif", fontSize: 12, color: "#8C7C69", marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ReservarPage() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [personas, setPersonas] = useState(2);
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState(false);
  const [error, setError] = useState("");

  const hoy = new Date().toISOString().slice(0, 10);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!nombre.trim() || !telefono.trim() || !fecha || !hora) {
      setError("Faltan datos por rellenar.");
      return;
    }
    setEnviando(true);
    const { error: dbError } = await supabase.from("reservas").insert({
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      fecha,
      hora,
      personas,
      status: "pendiente",
    });
    setEnviando(false);
    if (dbError) {
      setError("No se ha podido enviar la reserva. Inténtalo de nuevo.");
      return;
    }
    setHecho(true);
  };

  if (hecho) {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center" }}>
        <div style={{ textAlign: "center", padding: "48px 24px", width: "100%" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: COLORS.brass,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              fontSize: 24,
              color: COLORS.ink,
            }}
          >
            ✓
          </div>
          <h2 style={{ fontFamily: "Fraunces, serif", fontSize: 26, color: COLORS.cream, marginBottom: 8 }}>
            Reserva enviada
          </h2>
          <p style={{ fontFamily: "Inter, sans-serif", color: "#B8A995", fontSize: 15, lineHeight: 1.6 }}>
            {nombre}, tu mesa para {personas} el {fecha} a las {hora} está pendiente de confirmación.
            <br />
            Te avisamos al {telefono} en cuanto el equipo la confirme.
          </p>
          <button
            onClick={() => {
              setHecho(false);
              setNombre("");
              setTelefono("");
              setFecha("");
              setHora("");
              setPersonas(2);
            }}
            style={{
              marginTop: 24,
              background: "transparent",
              border: `1px solid ${COLORS.line}`,
              color: COLORS.brassLight,
              fontFamily: "Inter, sans-serif",
              fontSize: 14,
              padding: "10px 20px",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            Hacer otra reserva
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg }}>
      <div style={{ padding: "40px 24px 56px", maxWidth: 440, margin: "0 auto" }}>
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: COLORS.brass, fontWeight: 600, marginBottom: 6 }}>
            Reserva de mesa
          </p>
          <h1 style={{ fontFamily: "Fraunces, serif", fontSize: 34, color: COLORS.cream, lineHeight: 1.1, margin: 0 }}>
            Guárdanos un sitio
          </h1>
        </div>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Nombre">
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" style={inputStyle} />
          </Field>

          <Field label="Teléfono">
            <input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="600 000 000" style={inputStyle} />
          </Field>

          <div style={{ display: "flex", gap: 12 }}>
            <Field label="Fecha" style={{ flex: 1 }}>
              <input type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Personas" style={{ width: 110 }}>
              <input type="number" min={1} max={20} value={personas} onChange={(e) => setPersonas(Number(e.target.value))} style={inputStyle} />
            </Field>
          </div>

          <Field label="Hora">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {SLOTS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setHora(s)}
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: 13,
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: `1px solid ${hora === s ? COLORS.brass : COLORS.line}`,
                    background: hora === s ? COLORS.brass : "transparent",
                    color: hora === s ? COLORS.ink : "#C9BBA8",
                    cursor: "pointer",
                    fontWeight: hora === s ? 600 : 400,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>

          {error && (
            <p style={{ fontFamily: "Inter, sans-serif", color: COLORS.wineLight, fontSize: 13, margin: 0 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={enviando}
            style={{
              marginTop: 8,
              background: COLORS.brass,
              color: COLORS.ink,
              border: "none",
              borderRadius: 8,
              padding: "14px",
              fontFamily: "Inter, sans-serif",
              fontSize: 15,
              fontWeight: 600,
              cursor: enviando ? "default" : "pointer",
              opacity: enviando ? 0.7 : 1,
            }}
          >
            {enviando ? "Enviando…" : "Reservar mesa"}
          </button>
        </form>
      </div>
    </div>
  );
}
