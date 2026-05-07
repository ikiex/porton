import { useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";

const GenerarQR = () => {
  const [nombre, setNombre] = useState("");
  const [qr, setQr] = useState("");
  const [loading, setLoading] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const generar = async () => {
    if (!nombre.trim()) return;
    setLoading(true);
    try {
      const res = await api.post("/porton/accesos/generar/", {
        nombre_visitante: nombre,
      });
      setQr(res.data.qr);
    } catch {
      alert("Error al generar el QR");
    } finally {
      setLoading(false);
    }
  };

  const descargar = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-${nombre.replace(/\s+/g, "-")}.png`;
    a.click();
  };

  const compartir = async () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `qr-${nombre}.png`, { type: "image/png" });

      if (navigator.share) {
        try {
          await navigator.share({
            title: `Acceso QR - ${nombre}`,
            text: `Código QR de acceso para ${nombre}`,
            files: [file],
          });
        } catch {
          descargar();
        }
      } else {
        descargar();
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Generar acceso QR</h1>
          <p className="text-muted-foreground text-sm">Ingresa el nombre del visitante para crear su código de acceso</p>
        </div>

        {/* Form */}
        <Card className="border-border/50 shadow-lg">
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nombre del visitante</label>
              <Input
                placeholder="Ej: Juan Pérez"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && generar()}
                className="h-12"
              />
            </div>
            <Button
              onClick={generar}
              disabled={!nombre.trim() || loading}
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Generando...
                </span>
              ) : (
                "Generar QR"
              )}
            </Button>
            <Button
              onClick={() => navigate("/dashboard")}
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              Regresar
            </Button>
          </CardContent>
        </Card>

        {/* QR Result */}
        {qr && (
          <Card className="border-border/50 shadow-lg overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-success/10 px-4 py-3 flex items-center gap-2 border-b border-border/50">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              <span className="text-sm font-medium text-success">QR generado exitosamente</span>
            </div>
            <CardContent className="pt-6 pb-6 space-y-5">
              <div className="flex justify-center" ref={qrRef}>
                <div className="bg-background p-4 rounded-xl border border-border/50">
                  <QRCodeCanvas
                    value={qr}
                    size={220}
                    bgColor="hsl(0, 0%, 100%)"
                    fgColor="hsl(0, 0%, 0%)"
                    level="H"
                    includeMargin={false}
                  />
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Acceso para <span className="font-semibold text-foreground">{nombre}</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={descargar} className="h-11 gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Descargar
                </Button>
                <Button onClick={compartir} className="h-11 gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  Compartir
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default GenerarQR;