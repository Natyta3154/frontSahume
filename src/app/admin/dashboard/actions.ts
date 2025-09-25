'use server';

import { revalidatePath } from 'next/cache';

import { cookies } from 'next/headers';

// NOTA PARA EL DESARROLLADOR:
// Este archivo contiene "Server Actions" de Next.js.
// Estas funciones se ejecutan en el servidor y son el lugar ideal y seguro
// para realizar las llamadas a tu API de backend para crear, editar o eliminar datos.

// --- ACCIONES DE PRODUCTOS ---
// Conexión con el endpoint para AÑADIR un nuevo producto.

//const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const API_BASE_URL_GOOGLE = process.env.NEXT_PUBLIC_API_BASE_URL_GOOGLE;

// Función para añadir producto
export async function addProduct(formData: FormData) {

 const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;


  const newProduct = {
    nombre: formData.get('nombre'),
    descripcion: formData.get('descripcion'),
    precio: Number(formData.get('precio')),
    precioMayorista: formData.get('precioMayorista') ? Number(formData.get('precioMayorista')) : null,
    totalIngresado: formData.get('totalIngresado') ? Number(formData.get('totalIngresado')) : 0,
    stock: Number(formData.get('stock')),
    imagenUrl: formData.get('imagenUrl'),
    activo: formData.get('activo') === 'true',
    categoriaNombre: formData.get('categoriaNombre'),
    fragancias: (formData.get('fragancias') as string || '')
      .split(',')
      .map(f => f.trim())
      .filter(f => f),
  };

  try {
    const response = await fetch(`${API_BASE_URL_GOOGLE}/productos/agregar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        
      },
      body: JSON.stringify(newProduct),
    });

    if (!response.ok) {
      let errorMessage = 'Error desconocido';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || JSON.stringify(errorData);
      } catch {
        const text = await response.text();
        if (text) errorMessage = text;
      }
      throw new Error(`Error al añadir el producto: ${errorMessage}`);
    }

    console.log('Producto añadido con éxito.');
    revalidatePath('/admin/dashboard');
    revalidatePath('/products');

    return { success: true };
  } catch (error) {
    console.error('Error en addProduct:', error);
    return { error: (error as Error).message };
  }
}

// Función para editar producto
export async function editProduct(formData: FormData) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value || null;

  const productId = formData.get('id');
  if (!productId) {
    return { error: 'No se proporcionó ID de producto.' };
  }

  const categoriaNombre = formData.get('categoriaNombre') as string;
  const idCategoria = await getCategoryIdByName(categoriaNombre);

  const updatedProduct = {
    nombre: formData.get('nombre'),
    descripcion: formData.get('descripcion'),
    precio: Number(formData.get('precio')),
    precioMayorista: formData.get('precioMayorista') ? Number(formData.get('precioMayorista')) : null,
    totalIngresado: formData.get('totalIngresado') ? Number(formData.get('totalIngresado')) : Number(formData.get('stock')),
    stock: Number(formData.get('stock')),
    imagenUrl: formData.get('imagenUrl'),
    activo: formData.get('activo') === 'true',
    idCategoria: idCategoria,
    fragancias: (formData.get('fragancias') as string || '')
      .split(',')
      .map(f => f.trim())
      .filter(f => f),
    porcentajeDescuento: formData.get('porcentajeDescuento') ? Number(formData.get('porcentajeDescuento')) : null,
    fechaInicioDescuento: formData.get('fechaInicioDescuento') ? new Date(formData.get('fechaInicioDescuento') as string).toISOString().split('T')[0] : null,
    fechaFinDescuento: formData.get('fechaFinDescuento') ? new Date(formData.get('fechaFinDescuento') as string).toISOString().split('T')[0] : null,
  };

  try {
    const response = await fetch(`${API_BASE_URL_GOOGLE}/productos/editar/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(updatedProduct),
    });

    if (!response.ok) {
      let errorMessage = 'Error desconocido';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.mensaje || JSON.stringify(errorData);
      } catch {
        const text = await response.text();
        if (text) errorMessage = text;
      }
      throw new Error(`Error al editar el producto: ${errorMessage}`);
    }

    const data = await response.json();
    console.log('Producto editado con éxito:', data);
    revalidatePath('/admin/dashboard');
    revalidatePath('/products');

    return { success: true, data };
  } catch (error) {
    console.error('Error en editProduct:', error);
    return { error: (error as Error).message };
  }
}

// Función auxiliar para obtener el ID de categoría por nombre
async function getCategoryIdByName(categoryName: string): Promise<number | null> {
  try {
    const response = await fetch(`${API_BASE_URL_GOOGLE}/categorias`);
    const categories = await response.json();
    const category = categories.find((cat: any) => cat.nombre === categoryName);
    return category ? category.id : null;
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return null;
  }
}

// Función para eliminar producto
export async function deleteProduct(productId: number) {
  try {
    const response = await fetch(`${API_BASE_URL_GOOGLE}/productos/eliminar/${productId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      let errorMessage = 'Error desconocido';
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || JSON.stringify(errorData);
      } catch {
        const text = await response.text();
        if (text) errorMessage = text;
      }
      throw new Error(`Error al eliminar el producto: ${errorMessage}`);
    }

    console.log('Producto eliminado con éxito.');
    revalidatePath('/admin/dashboard');
    revalidatePath('/products');

    return { success: true };
  } catch (error) {
    console.error('Error en deleteProduct:', error);
    return { error: (error as Error).message };
  }
}

// --- ACCIONES DE USUARIOS Y PEDIDOS (POR IMPLEMENTAR) ---
// export async function editUser(formData: FormData) { ... }
// export async function deleteUser(userId: string) { ... }
// export async function updateOrderStatus(orderId: string, status: string) { ... }
