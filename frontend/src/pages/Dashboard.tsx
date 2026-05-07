import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";


import { 
  DoorOpen, 
  Car, 
  PersonStanding,
  LogOut,
  Settings,
  User
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

import GateButton from "@/components/ui/GateButton";
import api from "@/lib/api";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const { user, logout, refreshUser } = useAuth();
  
  const navigate = useNavigate();

  //const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [eventos, setEventos] = useState<any[]>([]);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [cargandoEventos, setCargandoEventos] = useState(false);
  

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const cargarEventos = async () => {
    try {
      setCargandoEventos(true);

      let url = "/porton/eventos/";

      if (desde && hasta) {
        url += `?desde=${desde}&hasta=${hasta}`;
      }

      const res = await api.get(url);
      setEventos(res.data);

    } catch (e) {
      console.error("Error cargando eventos");
    } finally {
      setCargandoEventos(false);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) {
      cargarEventos();
    }
  }, [user]);

  const cambiarPassword = async () => {
    setError("");
    setSuccess("");

    if (!newPassword) {
      setError("La contraseña no puede estar vacía");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      setLoading(true);

      await api.post("/usuarios/password/cambiar/", {
        password: newPassword,
      });

      await refreshUser();

      setSuccess("Contraseña actualizada correctamente");

    } catch (err: any) {
      setError("No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  const abrirPortonEntrada = async () => {
    const response = await api.post("/porton/abrir/", { tipo: "entrada" });
    console.log(response.data.mensaje);
  };

  const abrirPortonSalida = async () => {
    const response = await api.post("/porton/abrir/", { tipo: "salida" });
    console.log(response.data.mensaje);
  };

  const abrirAccesoPeatonal = async () => {
    const response = await api.post("/porton/abrir/", { tipo: "peatonal" });
    console.log(response.data.mensaje);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  if (user?.mustChangePassword) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full bg-card p-6 rounded-2xl border border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-2">
            Cambio de contraseña requerido
          </h2>

          <p className="text-sm text-muted-foreground mb-4">
            Por seguridad debes cambiar tu contraseña antes de continuar
          </p>

          <div className="space-y-4">
            <input
              type="password"
              placeholder="Nueva contraseña"
              className="w-full p-2 border rounded-xl bg-background"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <input
              type="password"
              placeholder="Confirmar contraseña"
              className="w-full p-2 border rounded-xl bg-background"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            {success && (
              <p className="text-sm text-success">{success}</p>
            )}

            <Button
              className="w-full"
              onClick={cambiarPassword}
              disabled={loading}
            >
              {loading ? "Actualizando..." : "Cambiar contraseña"}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              onClick={handleLogout}
            >
              Cerrar sesión
            </Button>

          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-accent rounded-xl flex items-center justify-center">
              <DoorOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Panel de Control</h1>
              <p className="text-sm text-muted-foreground">
                Hola, {user?.username}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user?.isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/admin")}
                className="rounded-xl"
              >
                <Settings className="w-5 h-5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Status card */}
          <motion.div variants={itemVariants}>
            <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 bg-success rounded-full animate-pulse" />
                <span className="text-sm font-medium text-foreground">
                  Sistema activo
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                Selecciona una opción para abrir el acceso correspondiente
              </p>
            </div>
          </motion.div>

          {/* Access buttons */}
          <motion.div variants={itemVariants} className="grid gap-4 md:grid-cols-3">
            <GateButton
              icon={Car}
              label="Portón Entrada"
              sublabel="Acceso vehicular"
              onClick={abrirPortonEntrada}
              variant="accent"
            />
            <GateButton
              icon={Car}
              label="Portón Salida"
              sublabel="Salida vehicular"
              onClick={abrirPortonSalida}
              variant="primary"
            />
            <GateButton
              icon={PersonStanding}
              label="Acceso Peatonal"
              sublabel="Entrada a pie"
              onClick={abrirAccesoPeatonal}
              variant="secondary"
            />

          {user?.isAdmin && (
            <GateButton
              icon={PersonStanding}
              label="Escanear QR"
              sublabel="Acceso peatonal"
              onClick={() => navigate("/qr/escanear")}
              variant="secondary"
            />
          )}

          <GateButton
            icon={User}
            label="Generar QR"
            sublabel="Visitantes"
            onClick={() => navigate("/qr/generar")}
            variant="accent"
          />
          </motion.div>

          {/* User info card */}
          <motion.div variants={itemVariants}>
            <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{user?.username}</p>
                  <p className="text-sm text-muted-foreground">
                    {user?.isAdmin ? "Administrador" : "Residente"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user?.cuotaPagada 
                      ? "bg-success/10 text-success" 
                      : "bg-destructive/10 text-destructive"
                  }`}>
                    {user?.cuotaPagada ? "Cuota al día" : "Cuota pendiente"}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
          {user?.isAdmin && (
            <motion.div variants={itemVariants}>
              <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                
                <h2 className="text-lg font-semibold mb-4">
                  Registro de eventos
                </h2>

                {/* Filtros */}
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <input
                    type="datetime-local"
                    className="p-2 border rounded-xl bg-background"
                    value={desde}
                    onChange={(e) => setDesde(e.target.value)}
                  />

                  <input
                    type="datetime-local"
                    className="p-2 border rounded-xl bg-background"
                    value={hasta}
                    onChange={(e) => setHasta(e.target.value)}
                  />

                  <Button onClick={cargarEventos}>
                    Buscar
                  </Button>
                </div>

                {/* Tabla de eventos */}
                <div className="space-y-2">
                  {cargandoEventos && (
                    <p className="text-sm text-muted-foreground">
                      Cargando eventos...
                    </p>
                  )}

                  {eventos.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3 border rounded-xl bg-background"
                    >
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{ev.accion}</span>
                        <span className="text-muted-foreground">
                          {new Date(ev.fecha).toLocaleString()}
                        </span>
                      </div>

                      <div className="text-xs text-muted-foreground">
                        Usuario: {ev.usuario || "Sistema"}
                      </div>

                      {ev.detalle && (
                        <div className="text-xs mt-1">
                          {ev.detalle}
                        </div>
                      )}
                    </div>
                  ))}

                  {eventos.length === 0 && !cargandoEventos && (
                    <p className="text-sm text-muted-foreground">
                      No hay eventos en este rango
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
