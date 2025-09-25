// src/lib/data.ts
import type { Product, BlogArticle, User, Order } from './types';


//const API_BASE_URL_GOOGLE = process.env.NEXT_PUBLIC_API_BASE_URL_GOOGLE;
const LOCAL_HOST_API_RENDER = process.env.NEXT_PUBLIC_API_BASE_URL;
// Función helper para convertir valores a número
function toNumber(value: any, fallback: number = 0): number {
  const num = Number(value);
  return isNaN(num) ? fallback : num;
}

// Función para mapear la respuesta de la API al tipo 'Product'
function mapApiToProduct(apiProduct: any): Product {
  const onSale = apiProduct.porcentajeDescuento && apiProduct.porcentajeDescuento > 0;

  return {
    // Backend
    id: apiProduct.id,
    nombre: apiProduct.nombre,
    descripcion: apiProduct.descripcion,
    precio: toNumber(apiProduct.precio),
    precioMayorista: toNumber(apiProduct.precioMayorista),
    totalIngresado: toNumber(apiProduct.totalIngresado),
    stock: toNumber(apiProduct.stock),
    imagenurl: apiProduct.imagenUrl || '',
    activo: apiProduct.activo,
    categoriaNombre: apiProduct.categoriaNombre,
    mensaje: apiProduct.mensaje,
    fragancias: apiProduct.fragancias || [],
    porcentajeDescuento: apiProduct.porcentajeDescuento,
    fechaInicioDescuento: apiProduct.fechaInicioDescuento,
    fechaFinDescuento: apiProduct.fechaFinDescuento,
    precioFinal: toNumber(apiProduct.precioFinal, toNumber(apiProduct.precio)),
    atributos: apiProduct.atributos,

    // Frontend
    name: apiProduct.nombre,
    description: apiProduct.descripcion,
    price: toNumber(apiProduct.precioFinal, toNumber(apiProduct.precio)),
    image: apiProduct.imagenUrl || '',
    category: apiProduct.categoriaNombre,
    rating: 4.5,
    reviews: 10,
    aromas: apiProduct.fragancias || [],
    brand: apiProduct.atributos?.find((a: any) => a.nombre.toLowerCase() === 'brand')?.valor,
    onSale: onSale,
    originalPrice: onSale ? toNumber(apiProduct.precio) : undefined,
  };
}

// --- CONEXIÓN AL BACKEND PARA PRODUCTOS ---

export async function getProducts(p0: { credentials: string; }): Promise<Product[]> {
  try {
    const response = await fetch(`${LOCAL_HOST_API_RENDER}/productos/listado`, { cache: 'no-cache', credentials: 'omit' });
    if (!response.ok) throw new Error(`Error al obtener los productos: ${response.statusText}`);
    const apiProducts = await response.json();
    return apiProducts.map(mapApiToProduct);
  } catch (error) {
    console.error("No se pudieron obtener los productos:", error);
    return [];
  }
}

export async function getProductById(id: string): Promise<Product | undefined> {
  try {
    const response = await fetch(`${LOCAL_HOST_API_RENDER}/productos/${id}`, { cache: 'no-cache', credentials: 'omit' });
    if (!response.ok) {
      if (response.status === 404) return undefined;
      throw new Error(`Error al obtener el producto: ${response.statusText}`);
    }
    const apiProduct = await response.json();
    return mapApiToProduct(apiProduct);
  } catch (error) {
    console.error(`No se pudo obtener el producto con id ${id}:`, error);
    return undefined;
  }
}

// --- DATOS DE EJEMPLO ---
export const users: User[] = [
  { id: 'usr_1', name: 'Sarah L.', email: 'sarah.l@example.com', joinDate: '2023-01-15' },
  { id: 'usr_2', name: 'Michael B.', email: 'michael.b@example.com', joinDate: '2023-02-20' },
  { id: 'usr_3', name: 'Jessica P.', email: 'jessica.p@example.com', joinDate: '2023-03-10' },
  { id: 'usr_4', name: 'David C.', email: 'david.c@example.com', joinDate: '2023-04-05' },
];

export const orders: Order[] = [
  {
    id: 'ord_1',
    customerName: 'Sarah L.',
    date: '2023-10-20',
    status: 'Delivered',
    total: 62.98,
    items: [
      { productId: '2', productName: 'Ceramic Ultrasonic Diffuser', quantity: 1, price: 49.99 },
      { productId: '1', productName: 'Sandalwood Incense Sticks', quantity: 1, price: 12.99 },
    ],
  },
  {
    id: 'ord_2',
    customerName: 'Michael B.',
    date: '2023-11-01',
    status: 'Shipped',
    total: 33.49,
    items: [
      { productId: '3', productName: 'Pure Lavender Essential Oil', quantity: 1, price: 18.50 },
      { productId: '9', productName: 'Peppermint Essential Oil', quantity: 1, price: 13.50 },
    ],
  },
  {
    id: 'ord_3',
    customerName: 'Jessica P.',
    date: '2023-11-05',
    status: 'Pending',
    total: 15.00,
    items: [
      { productId: '4', productName: 'Palo Santo Sticks', quantity: 1, price: 15.00 },
    ],
  },
];

export const blogArticles: BlogArticle[] = [
  {
    slug: 'beginners-guide-to-aromatherapy',
    title: 'A Beginner\'s Guide to Aromatherapy',
    summary: 'Discover the basics of aromatherapy, from what it is to how you can incorporate it into your daily life for enhanced well-being.',
    author: 'Jane Doe',
    date: 'October 26, 2023',
    image: 'https://picsum.photos/800/600?random=10',
    content: '<p>Aromatherapy is a holistic healing treatment...</p>'
  },
  {
    slug: 'top-5-essential-oils-for-relaxation',
    title: 'Top 5 Essential Oils for Relaxation',
    summary: 'Unwind and de-stress with our top five essential oils...',
    author: 'John Smith',
    date: 'November 5, 2023',
    image: 'https://picsum.photos/800/600?random=11',
    content: '<p>In our fast-paced world, finding moments of calm...</p>'
  },
  {
    slug: 'creating-a-mindful-space-with-incense',
    title: 'Creating a Mindful Space with Incense',
    summary: 'Learn how the ancient practice of burning incense can help you...',
    author: 'Emily White',
    date: 'November 15, 2023',
    image: 'https://picsum.photos/800/600?random=12',
    content: '<p>The ritual of burning incense has been used for centuries...</p>'
  },
];
