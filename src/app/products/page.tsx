"use client";

import { getProducts } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo } from "react";
import type { Product } from "@/lib/types";
import { useSearchParams } from "next/navigation";

type Category = Product['categoriaNombre'] | 'all';
type Brand = string | 'all';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get('category') as Category) || 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<Category>(initialCategory);
  const [brandFilter, setBrandFilter] = useState<Brand>('all');

  useEffect(() => {
    async function loadProducts() {
      const fetchedProducts = await getProducts({ credentials: "omit" });

      // Asegurarse de que precioFinal esté definido para cada producto
      const productsWithFinalPrice = fetchedProducts.map(p => ({
        ...p,
        precioFinal: p.precioFinal ?? p.precio
      }));

      setProducts(productsWithFinalPrice);
    }
    loadProducts();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(products.map(p => p.categoriaNombre))];
    return [
      { name: "Todas las Categorías", value: "all" },
      ...uniqueCategories.map(c => ({ name: c, value: c as Category }))
    ];
  }, [products]);

  const brands = useMemo(() => {
    const uniqueBrands = [...new Set(products.map(p => p.brand).filter(Boolean) as string[])];
    return [
      { name: "Todas las Marcas", value: "all" },
      ...uniqueBrands.map(b => ({ name: b, value: b as Brand }))
    ];
  }, [products]);

  const filteredProducts = products.filter(product => {
    const categoryMatch = categoryFilter === 'all' || product.categoriaNombre === categoryFilter;
    const brandMatch = brandFilter === 'all' || product.brand === brandFilter;
    return categoryMatch && brandMatch;
  });

  // Función para detectar si hay oferta activa
  const hasActiveOffer = (product: Product) => {
    if (!product.porcentajeDescuento) return false;
    const hoy = new Date();
    const inicio = product.fechaInicioDescuento ? new Date(product.fechaInicioDescuento) : null;
    const fin = product.fechaFinDescuento ? new Date(product.fechaFinDescuento) : null;
    return (!inicio || hoy >= inicio) && (!fin || hoy <= fin);
  };

  // Función para obtener el precio con descuento si existe
  const getOfferPrice = (product: Product) => {
    return hasActiveOffer(product) ? product.precioFinal : product.precio;
  };

  return (
    <div className="container mx-auto px-4 py-16 md:py-24">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl text-foreground">
          Nuestra Colección
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
          Explora nuestra selección curada de productos de aromaterapia, diseñados para traer equilibrio y tranquilidad a tu vida.
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-col items-center mb-12 gap-4">
        <div className="flex justify-center flex-wrap gap-2 md:gap-4">
          {categories.map(category => (
            <Button
              key={category.value}
              variant={categoryFilter === category.value ? "default" : "outline"}
              onClick={() => {
                setCategoryFilter(category.value);
                setBrandFilter('all');
              }}
              className="capitalize"
            >
              {category.name}
            </Button>
          ))}
        </div>
        <div className="flex justify-center flex-wrap gap-2 md:gap-4">
          {brands.map(brand => (
            <Button
              key={brand.value}
              variant={brandFilter === brand.value ? "secondary" : "ghost"}
              onClick={() => setBrandFilter(brand.value)}
              className="capitalize"
              size="sm"
            >
              {brand.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Productos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map(product => (
          <Card key={product.id} className="overflow-hidden group flex flex-col">
            <CardHeader className="p-0">
              <Link href={`/products/${product.id}`} className="block overflow-hidden aspect-square relative">
                {product.imagenurl ? (
                  <Image
                    src={product.imagenurl}
                    alt={product.nombre}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex items-center justify-center bg-gray-100 text-gray-400 w-full h-full">
                    Sin imagen
                  </div>
                )}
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
                <p className={`font-bold text-lg ${hasActiveOffer(product) ? 'text-destructive' : 'text-foreground'}`}>
                  ${getOfferPrice(product).toFixed(2)}
                </p>
                {hasActiveOffer(product) && (
                  <p className="text-sm text-muted-foreground line-through">
                    ${product.precio.toFixed(2)}
                  </p>
                )}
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
        ))}
      </div>
    </div>
  );
}

