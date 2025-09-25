"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardHeader, CardContent, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type OfertaProducto = {
  id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  imagenUrl?: string;
  ofertas: {
    idOferta: number;
    valorDescuento: number;
    tipoDescuento: "PORCENTAJE" | "MONTO";
    fechaInicio: string;
    fechaFin: string;
    estado: boolean;
    precio: number; // precio ya con descuento
  }[];
};

const API_BASE_URL_GOOGLE = process.env.NEXT_PUBLIC_API_BASE_URL_GOOGLE;

export default function DealsPage() {
  const [productos, setProductos] = useState<OfertaProducto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await fetch(`${API_BASE_URL_GOOGLE}/productos/listado`); // tu endpoint real
        const data: OfertaProducto[] = await res.json();

        // Filtrar solo productos con ofertas activas
        const hoy = new Date();
        const productosConOfertas = data
          .map((p) => ({
            ...p,
            ofertas: p.ofertas.filter((o) => {
              const inicio = new Date(o.fechaInicio);
              const fin = new Date(o.fechaFin);
              return o.estado && hoy >= inicio && hoy <= fin;
            }),
          }))
          .filter((p) => p.ofertas.length > 0);

        setProductos(productosConOfertas);
      } catch (error) {
        console.error("Error cargando productos con ofertas:", error);
        setProductos([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProductos();
  }, []);

  return (
    <div className="container mx-auto px-4 py-16 md:py-24">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl text-foreground">
          Ofertas Especiales
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
          No te pierdas estas ofertas por tiempo limitado en tus productos de aromaterapia favoritos.
        </p>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Cargando ofertas...</p>
      ) : productos.length === 0 ? (
        <p className="text-center text-muted-foreground">No hay ofertas disponibles.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {productos.map((product) =>
            product.ofertas.map((oferta) => (
              <Card key={oferta.idOferta} className="overflow-hidden group flex flex-col">
                <CardHeader className="p-0">
                  <Link href={`/products/${product.id}`} className="block overflow-hidden aspect-square relative">
                    <Image
                      src={product.imagenUrl || "/placeholder.jpg"}
                      alt={product.nombre}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <Badge variant="destructive" className="absolute top-3 right-3">OFERTA</Badge>
                  </Link>
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                  <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors">
                    <CardTitle className="font-headline text-xl mb-2 h-14">
                      {product.nombre}
                    </CardTitle>
                  </Link>
                  {product.descripcion && (
                    <p className="text-sm text-muted-foreground mb-2">{product.descripcion}</p>
                  )}
                  <div className="flex items-baseline gap-2">
                    <p className="font-bold text-lg text-destructive">
                      ${oferta.precio.toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground line-through">
                      ${product.precio.toFixed(2)}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Stock: {product.stock}
                  </p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button asChild className="w-full">
                    <Link href={`/products/${product.id}`}>Ver Detalles</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
