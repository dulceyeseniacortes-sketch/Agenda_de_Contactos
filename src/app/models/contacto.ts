/**
 * ============================================
 * OPCIONES VÁLIDAS DE CATEGORÍA (Type)
 * ============================================
 * Definimos un tipo estricto en TypeScript para que solo
 * permita los tres valores requeridos por la rúbrica.
 */
export type CategoriaContacto = 'personal' | 'trabajo' | 'familia';

/**
 * ============================================
 * MODELO COMPLETO: Contacto
 * ============================================
 */
export interface Contacto {
  id: number;
  nombre: string;
  telefono: string;
  email: string;             // Cambiado de 'correo' a 'email' para coincidir con FastAPI
  categoria: CategoriaContacto; // <-- Nuevo campo agregado
}

/**
 * ============================================
 * MODELO DE ENTRADA: ContactoCreate
 * ============================================
 */
export interface ContactoCreate {
  nombre: string;
  telefono: string;
  email: string;             // Cambiado de 'correo' a 'email'
  categoria: CategoriaContacto; // <-- Nuevo campo agregado para el formulario
}