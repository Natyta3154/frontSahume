"use client";

import { getProducts } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';

  const LOCAL_HOST_API_RENDER = process.env.NEXT_PUBLIC_API_BASE_URL;
//const API_BASE_URL_GOOGLE = process.env.NEXT_PUBLIC_API_BASE_URL_GOOGLE;

export default function AdminDashboardPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ===== CHECK SESSION AL CARGAR =====
useEffect(() => {
  const checkSession = async () => {
    try {
      const res = await fetch(`${LOCAL_HOST_API_RENDER}/usuarios/perfil`, {
        method: "GET",
        credentials: "include",
      });

      if (!res.ok) throw new Error("No hay sesión activa");

      const data = await res.json();

      // Solo redirigir si no es admin
      if (data.usuario.rol !== "ADMIN") {
        router.push("/productos/listado");
      }

      setIsLoading(false); // marcar que ya cargó
    } catch (err) {
      console.error(err);
      router.push("/login");
    }
  };

  checkSession();
}, [router]);


  // ===== ELIMINAR PRODUCTO =====
  const handleDeleteProduct = async (productId: number) => {
    try {
      const res = await fetch(`${LOCAL_HOST_API_RENDER}/productos/eliminar/${productId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Cookie HttpOnly
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert("No se pudo eliminar el producto: " + (data.error || data.mensaje || res.statusText));
        return;
      }

      setProducts(prev => prev.filter(p => p.id !== productId));

    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Error al eliminar producto, revisa la consola.");
    }
  };

  // ===== AGREGAR PRODUCTO =====
  const handleAddProduct = async (formData: FormData) => {
    try {
      const res = await fetch(`${LOCAL_HOST_API_RENDER}/productos/crear`, {
        method: "POST",
        body: formData,
        credentials: "include", // Cookie HttpOnly
      });
      if (!res.ok) throw new Error("Error al crear producto");

      const fetchedProducts = await getProducts({ credentials: "include" });
      setProducts(fetchedProducts);
    } catch (error) {
      console.error('Error adding product:', error);
      alert((error as Error).message);
    }
  };

  // ===== EDITAR PRODUCTO =====
  const handleEditProduct = async (formData: FormData) => {
    try {
      const res = await fetch(`${LOCAL_HOST_API_RENDER}/productos/editar`, {
        method: "PUT",
        body: formData,
        credentials: "include", // Cookie HttpOnly
      });
      if (!res.ok) throw new Error("Error al editar producto");

      const fetchedProducts = await getProducts({ credentials: "include" });
      setProducts(fetchedProducts);
      setSelectedProduct(null);
    } catch (error) {
      console.error('Error editing product:', error);
      alert((error as Error).message);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-headline text-2xl">Panel de Administración</CardTitle>
            <CardDescription>Gestiona los productos, usuarios y pedidos de tu tienda.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="products">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="products">Productos</TabsTrigger>
              <TabsTrigger value="users">Usuarios</TabsTrigger>
              <TabsTrigger value="orders">Pedidos</TabsTrigger>
            </TabsList>

            {/* ===== PRODUCTOS ===== */}
            <TabsContent value="products" className="mt-6">
              {/* BOTÓN AÑADIR */}
              <div className="flex justify-end mb-4">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Añadir Producto
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                    <form action={handleAddProduct}>
                      {/* Aquí van tus inputs como antes */}
                      {/* ... */}
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {/* TABLA DE PRODUCTOS */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Imagen</TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>P. Mayorista</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Total Ingresado</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-4">
                          No hay productos disponibles
                        </TableCell>
                      </TableRow>
                    ) : (
                      products.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <Image
                              alt={product.nombre}
                              className="aspect-square rounded-md object-cover"
                              height={64}
                              width={64}
                              src={product.imagenurl || "https://placehold.co/64x64?text=No+Img"}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{product.nombre}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{product.categoriaNombre}</Badge>
                          </TableCell>
                          <TableCell>${product.precio.toFixed(2)}</TableCell>
                          <TableCell>{product.precioMayorista ? `$${product.precioMayorista.toFixed(2)}` : 'N/A'}</TableCell>
                          <TableCell>{product.stock}</TableCell>
                          <TableCell>{product.totalIngresado || 0}</TableCell>
                          <TableCell>
                            <Badge variant={product.activo ? "default" : "secondary"}>
                              {product.activo ? "Activo" : "Inactivo"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {/* Editar */}
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm" onClick={() => setSelectedProduct(product)}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                              </Dialog>

                              {/* Eliminar */}
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Esta acción no se puede deshacer. Esto eliminará permanentemente el producto.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteProduct(product.id)}>
                                      Eliminar
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* ===== USUARIOS ===== */}
            <TabsContent value="users" className="mt-6">
              {/* Contenido de usuarios */}
            </TabsContent>

            {/* ===== PEDIDOS ===== */}
            <TabsContent value="orders" className="mt-6">
              {/* Contenido de pedidos */}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* ===== DIALOG EDIT PRODUCT ===== */}
      {selectedProduct && (
        <Dialog open={!!selectedProduct} onOpenChange={(isOpen) => !isOpen && setSelectedProduct(null)}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <form action={handleEditProduct}>
              {/* Aquí van tus inputs de edición como antes */}
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );



  
}
