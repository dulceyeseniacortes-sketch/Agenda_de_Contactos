import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contacto, ContactoCreate } from '../models/contacto';

/**
 * ==========================================================
 * SERVICIO DE CONTACTOS
 * ==========================================================
 */
@Injectable({
  providedIn: 'root'
})
export class ContactosService {

  private http = inject(HttpClient);
  private readonly apiUrl = 'http://127.0.0.1:8000/contactos';

  // Signals base de estado de la aplicación
  private contactosSignal = signal<Contacto[]>([]);
  contactos = this.contactosSignal.asReadonly();

  private textoBusquedaSignal = signal<string>('');
  textoBusqueda = this.textoBusquedaSignal.asReadonly();

  // Parte 2: Agregar Signal para el estado de la categoría seleccionada ('todos' por defecto)
  private categoriaSeleccionadaSignal = signal<string>('todos');
  categoriaSeleccionada = this.categoriaSeleccionadaSignal.asReadonly();

  private cargandoSignal = signal<boolean>(false);
  cargando = this.cargandoSignal.asReadonly();

  private errorSignal = signal<string>('');
  error = this.errorSignal.asReadonly();

  /**
   * ----------------------------------------------------------
   * Computed: contactosFiltrados (MODIFICADO)
   * ----------------------------------------------------------
   * Ahora este computed es doblemente reactivo: filtra AUTOMÁTICAMENTE
   * tanto por el texto del buscador como por el filtro visual de categoría.
   */
  contactosFiltrados = computed(() => {
    const texto = this.textoBusquedaSignal().trim().toLowerCase();
    const categoria = this.categoriaSeleccionadaSignal();
    let lista = this.contactosSignal();

    // 1. Primero filtramos por Categoría si no está en 'todos'
    if (categoria !== 'todos') {
      lista = lista.filter(contacto => contacto.categoria === categoria);
    }

    // 2. Luego filtramos por el texto del buscador (Corregido: cambiado 'correo' por 'email')
    if (!texto) {
      return lista;
    }

    return lista.filter(contacto =>
      contacto.nombre.toLowerCase().includes(texto) ||
      contacto.telefono.toLowerCase().includes(texto) ||
      contacto.email.toLowerCase().includes(texto)
    );
  });

  totalContactos = computed(() => this.contactosSignal().length);

  /**
   * Actualiza el signal del filtro por categoría
   */
  actualizarFiltroCategoria(categoria: string): void {
    this.categoriaSeleccionadaSignal.set(categoria);
  }

  /**
   * ----------------------------------------------------------
   * Método Requerido: obtenerPorCategoria(categoria: string)
   * ----------------------------------------------------------
   * Consume de forma directa el endpoint GET de FastAPI por categoría.
   */
  obtenerPorCategoria(categoria: string): Observable<Contacto[]> {
    return this.http.get<Contacto[]>(`${this.apiUrl}/categoria/${categoria}`);
  }

  cargarContactos(): void {
    this.cargandoSignal.set(true);
    this.errorSignal.set('');

    this.http.get<Contacto[]>(`${this.apiUrl}/`).subscribe({
      next: (respuesta) => {
        this.contactosSignal.set(respuesta);
        this.cargandoSignal.set(false);
      },
      error: () => {
        this.errorSignal.set('No se pudieron cargar los contactos desde el servidor.');
        this.cargandoSignal.set(false);
      }
    });
  }

  actualizarTextoBusqueda(texto: string): void {
    this.textoBusquedaSignal.set(texto);
  }

  agregar(datos: ContactoCreate): void {
    this.errorSignal.set('');

    this.http.post<Contacto>(`${this.apiUrl}/`, datos).subscribe({
      next: (contactoCreado) => {
        this.contactosSignal.update(listaActual => [...listaActual, contactoCreado]);
      },
      error: () => {
        this.errorSignal.set('No se pudo guardar el contacto.');
      }
    });
  }

  actualizar(id: number, datos: ContactoCreate): void {
    this.errorSignal.set('');

    this.http.put<Contacto>(`${this.apiUrl}/${id}`, datos).subscribe({
      next: (contactoActualizado) => {
        this.contactosSignal.update(listaActual =>
          listaActual.map(contacto =>
            contacto.id === id ? contactoActualizado : contacto
          )
        );
      },
      error: () => {
        this.errorSignal.set('No se pudo actualizar el contacto.');
      }
    });
  }

  eliminar(id: number): void {
    this.errorSignal.set('');

    this.http.delete(`${this.apiUrl}/${id}`).subscribe({
      next: () => {
        this.contactosSignal.update(listaActual =>
          listaActual.filter(contacto => contacto.id !== id)
        );
      },
      error: () => {
        this.errorSignal.set('No se pudo eliminar el contacto.');
      }
    });
  }

  obtenerPorId(id: number): Contacto | undefined {
    return this.contactosSignal().find(contacto => contacto.id === id);
  }
}