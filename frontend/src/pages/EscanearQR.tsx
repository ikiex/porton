import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import api from "@/lib/api";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const EscanearQR = () => {
  const [resultado, setResultado] = useState<any>(null);
  const [codigo, setCodigo] = useState<string | null>(null);
  const [mostrarCamara, setMostrarCamara] = useState(false);
  const navigate = useNavigate();

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const procesadoRef = useRef(false);

  useEffect(() => {
    const scanner = new Html5Qrcode("reader");
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 250 },

      async (decodedText) => {
        if (procesadoRef.current) return;
        procesadoRef.current = true;

        if (!decodedText.includes(".")) {
          setResultado({
            ok: false,
            mensaje: "Formato de QR inválido",
          });
          await scanner.stop().catch(() => {});
          return;
        }

        setCodigo(decodedText);
        await scanner.stop().catch(() => {});
        setMostrarCamara(true);
      }
    );

    return () => {
      scanner.stop().catch(() => {});
    };
  }, []);

  const reiniciar = async () => {
    setCodigo(null);
    setMostrarCamara(false);
    setResultado(null);
    procesadoRef.current = false;

    if (scannerRef.current) {
      await scannerRef.current.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 250 },

        async (decodedText) => {
          if (procesadoRef.current) return;
          procesadoRef.current = true;
          setCodigo(decodedText);
          await scannerRef.current?.stop().catch(() => {});
          setMostrarCamara(true);
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">

        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold">Escanear QR</h1>
          <p className="text-sm text-muted-foreground">
            Escanea el código del visitante
          </p>
        </div>

        {/* Scanner */}
        {!mostrarCamara && !resultado && (
          <Card>
            <CardContent className="pt-6 space-y-4">

              <div
                id="reader"
                className="w-full rounded-xl overflow-hidden"
              />

              <p className="text-xs text-center text-muted-foreground">
                Apunta la cámara al código QR
              </p>

            </CardContent>
          </Card>
        )}

        {/* Captura de foto */}
        {mostrarCamara && (
          <Card className="animate-in fade-in slide-in-from-bottom-4">
            <CardContent className="pt-6 space-y-4">

              <p className="text-center text-sm font-medium">
                Toma foto de la credencial
              </p>

              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="w-full"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file || !codigo) return;

                  const formData = new FormData();
                  formData.append("codigo", codigo);
                  formData.append("foto", file);

                  try {
                    const res = await api.post(
                      "/porton/accesos/validar/",
                      formData,
                      {
                        headers: {
                          "Content-Type": "multipart/form-data",
                        },
                      }
                    );

                    setResultado({
                      ok: true,
                      mensaje: res.data.mensaje,
                      visitante: res.data.visitante,
                    });
                    setTimeout(() => {
                      navigate("/dashboard");
                    }, 2000);

                  } catch (err: any) {
                    setResultado({
                      ok: false,
                      mensaje:
                        err.response?.data?.error || "Error al validar QR",
                    });
                  }

                  setMostrarCamara(false);
                }}
              />

            </CardContent>
          </Card>
        )}

        <Button
              onClick={() => navigate("/dashboard")}
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              Regresar
        </Button>

        {/* Resultado */}
        {resultado && (
          <Card className="animate-in fade-in slide-in-from-bottom-4">
            <CardContent className="pt-6 space-y-4 text-center">

              <div
                className={`p-4 rounded-xl ${
                  resultado.ok
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                <p className="font-semibold">{resultado.mensaje}</p>

                {resultado.visitante && (
                  <p className="text-sm mt-1">
                    {resultado.visitante}
                  </p>
                )}
              </div>

              <Button onClick={reiniciar} className="w-full">
                Escanear otro
              </Button>

            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
};

export default EscanearQR;