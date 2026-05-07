import { useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";
import {
  ArrowLeft,
  UserPlus,
  Users,
  Search,
  MoreVertical,
  Check,
  X,
  Key,
  Trash2,
  DollarSign,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Usuario {
  id: number;
  username: string;
  email: string;
  cuota_pagada: boolean;
  must_change_password: boolean;
  is_superuser: boolean;
  casa: string;
}

// Datos de ejemplo - en producción vendrían del backend


const Admin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewUserModal, setShowNewUserModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);
  
  const [newUser, setNewUser] = useState({
    username: "",
    nombre: "",
    casa: "",
    email: "",
    password: "",
  });
  const [newPassword, setNewPassword] = useState("");

  const openEditModal = (usuario: Usuario) => {
    setEditUser(usuario);
    setShowEditModal(true);
  };

  // Redirigir si no es admin
  if (!user?.isAdmin) {
    navigate("/dashboard");
    return null;
  }
  
  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const res = await api.get("/usuarios/");
      setUsuarios(res.data);
      console.log(res.data)
    } catch (err) {
      console.error("Error cargando usuarios", err);
    }
  };

  const filteredUsers = usuarios.filter(
    (u) =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateUser = async () => {
    try {
      await api.put(`/usuarios/${editUser.id}/actualizar/`, {
        username: editUser.username,
        email: editUser.email,
        cuota_pagada: editUser.cuota_pagada,
        must_change_password: editUser.must_change_password,
        password: editUser.password || undefined,
      });

      setShowEditModal(false);
      setEditUser(null);
      cargarUsuarios();
    } catch (err) {
      console.error("Error actualizando usuario", err);
    }
  };

  const handleCreateUser = async () => {
    try {
      await api.post("/usuarios/crear/", {
        username: newUser.username,
        email: newUser.email,
        password: newUser.password
      });

      setShowNewUserModal(false);
      setNewUser({ username: "", nombre: "", casa: "", password: "", email: "" });

      cargarUsuarios();
    } catch (err) {
      console.error("Error creando usuario", err);
    }
  };

  const handleToggleCuota = async (id: number) => {
    try {
      await api.post(`/usuarios/${id}/cuota/`);
      cargarUsuarios();
    } catch (err) {
      console.error("Error cambiando cuota", err);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedUser) return;

    try {
      await api.post(`/usuarios/${selectedUser.id}/password/`, {
        password: newPassword,
      });

      setShowPasswordModal(false);
      setNewPassword("");
      setSelectedUser(null);

      cargarUsuarios();
    } catch (err) {
      console.error("Error cambiando contraseña", err);
    }
  };

  const handleDeleteUser = async (id: number) => {
    try {
      await api.delete(`/usuarios/${id}/`);
      cargarUsuarios();
    } catch (err) {
      console.error("Error eliminando usuario", err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/dashboard")}
            className="rounded-xl"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-semibold text-foreground">Administración</h1>
            <p className="text-sm text-muted-foreground">
              Gestión de usuarios
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Actions bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Buscar usuarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 rounded-xl"
              />
            </div>
            <Button
              onClick={() => setShowNewUserModal(true)}
              className="gradient-primary text-white rounded-xl h-11 shadow-glow-primary"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              Nuevo Usuario
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{usuarios.length}</p>
                  <p className="text-xs text-muted-foreground">Total usuarios</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                  <Check className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {usuarios.filter((u) => u.cuota_pagada).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Al día</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <X className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {usuarios.filter((u) => !u.cuota_pagada).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Pendientes</p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                  <Key className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {usuarios.filter((u) => u.must_change_password).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Cambio pendiente</p>
                </div>
              </div>
            </div>
          </div>

          {/* Users list */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Usuario
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Casa
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Estado Cuota
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Contraseña
                    </th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredUsers.map((usuario) => (
                      <motion.tr
                        key={usuario.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div>
                            <p className="font-medium text-foreground">
                              {usuario.username}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {usuario.email}
                            </p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-foreground">{usuario.casa}</span>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleCuota(usuario.id)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                              usuario.cuota_pagada
                                ? "bg-success/10 text-success hover:bg-success/20"
                                : "bg-destructive/10 text-destructive hover:bg-destructive/20"
                            }`}
                          >
                            {usuario.cuota_pagada ? "Pagada" : "Pendiente"}
                          </button>
                        </td>
                        <td className="p-4">
                          {usuario.must_change_password && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-warning/10 text-warning">
                              Debe cambiar
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="rounded-lg">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem
                                onClick={() => handleToggleCuota(usuario.id)}
                              >
                                <DollarSign className="w-4 h-4 mr-2" />
                                {usuario.cuota_pagada ? "Marcar pendiente" : "Marcar pagada"}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openEditModal(usuario)}>
                                <Key className="w-4 h-4 mr-2" />
                                Editar usuario
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteUser(usuario.id)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </main>

      {/* New User Modal */}
      <Dialog open={showNewUserModal} onOpenChange={setShowNewUserModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Nuevo Usuario</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nombre completo</Label>
              <Input
                value={newUser.nombre}
                onChange={(e) => setNewUser({ ...newUser, nombre: e.target.value })}
                placeholder="Juan Pérez"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Usuario</Label>
              <Input
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                placeholder="juan.perez"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Casa/Departamento</Label>
              <Input
                value={newUser.casa}
                onChange={(e) => setNewUser({ ...newUser, casa: e.target.value })}
                placeholder="A-101"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Contraseña temporal</Label>
              <Input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="••••••••"
                className="rounded-xl"
              />
              <p className="text-xs text-muted-foreground">
                El usuario deberá cambiar esta contraseña al iniciar sesión
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewUserModal(false)} className="rounded-xl">
              Cancelar
            </Button>
            <Button onClick={handleCreateUser} className="gradient-primary text-white rounded-xl">
              Crear Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Update User Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
          </DialogHeader>

          {editUser && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Usuario</Label>
                <Input
                  value={editUser.username}
                  onChange={(e) =>
                    setEditUser({ ...editUser, username: e.target.value })
                  }
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  value={editUser.email}
                  onChange={(e) =>
                    setEditUser({ ...editUser, email: e.target.value })
                  }
                  className="rounded-xl"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Casa/Departamento</Label>
                <Input
                  value={editUser.casa}
                  onChange={(e) =>
                    setEditUser({ ...editUser, casa: e.target.value })
                  }
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label>Nueva contraseña (opcional)</Label>
                <Input
                  type="password"
                  onChange={(e) =>
                    setEditUser({ ...editUser, password: e.target.value })
                  }
                  placeholder="Dejar vacío para no cambiar"
                  className="rounded-xl"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editUser.cuota_pagada}
                  onChange={(e) =>
                    setEditUser({ ...editUser, cuota_pagada: e.target.checked })
                  }
                />
                <Label>Cuota pagada</Label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editUser.must_change_password}
                  onChange={(e) =>
                    setEditUser({
                      ...editUser,
                      must_change_password: e.target.checked,
                    })
                  }
                />
                <Label>Debe cambiar contraseña</Label>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowEditModal(false)}
              className="rounded-xl"
            >
              Cancelar
            </Button>

            <Button
              onClick={handleUpdateUser}
              className="gradient-primary text-white rounded-xl"
            >
              Guardar cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Modal */}
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Asignar Nueva Contraseña</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Usuario: <span className="font-medium text-foreground">{selectedUser?.username}</span>
            </p>
            <div className="space-y-2">
              <Label>Nueva contraseña</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="rounded-xl"
              />
              <p className="text-xs text-muted-foreground">
                El usuario deberá cambiar esta contraseña al iniciar sesión
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordModal(false)} className="rounded-xl">
              Cancelar
            </Button>
            <Button onClick={handleResetPassword} className="gradient-primary text-white rounded-xl">
              Asignar Contraseña
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
