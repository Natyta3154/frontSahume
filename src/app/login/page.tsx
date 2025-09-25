"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  //const API_BASE_URL_GOOGLE = process.env.NEXT_PUBLIC_API_BASE_URL_GOOGLE;
  const LOCAL_HOST_API_RENDER = process.env.NEXT_PUBLIC_API_BASE_URL;

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${LOCAL_HOST_API_RENDER}/usuarios/login`, {
        method: "POST",
        credentials: "include", // cookies HttpOnly
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const text = await res.text();
        setError(text || "Error en login");
        return;
      }

      const data = await res.json();

      if (!data.usuario?.rol) {
        setError("Rol desconocido");
        return;
      }

      // === Redirigir según rol ===
      const rol = data.usuario.rol.toUpperCase();
      if (rol === "ADMIN") {
       router.push(`/admin/dashboard`);
      } else if (rol === "USER") {
        router.push("/");
      } else {
        setError("Rol desconocido");
      }
    } catch (err) {
      console.error(err);
      setError("Error conectando con el servidor");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-14rem)] py-12">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Login</CardTitle>
            <CardDescription>Ingresa tu correo para acceder a tu cuenta.</CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4">
            {error && <p className="text-red-500">{error}</p>}

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2 relative">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-9 p-1"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <Button type="submit" className="w-full">Login</Button>
          </CardContent>

          <CardFooter className="text-center text-sm">
            ¿No tienes una cuenta? <a href="/signup" className="underline ml-1">Regístrate</a>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
