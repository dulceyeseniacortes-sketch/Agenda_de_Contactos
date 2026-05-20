from fastapi import HTTPException, status
from app.data.contactos_data import contactos_db
from app.models.contacto_model import Contacto, ContactoCreate, CategoriaEnum

def obtener_contactos() -> list[Contacto]:
    """
    Devuelve la lista completa de contactos.
    """
    return contactos_db


def obtener_contacto_por_id(contacto_id: int) -> Contacto:
    """
    Busca y devuelve un contacto según su id.
    """
    for contacto in contactos_db:
        if contacto.id == contacto_id:
            return contacto

    raise HTTPException(
        status_code=404,
        detail="Contacto no encontrado"
    )


def obtener_contactos_por_categoria(categoria: str) -> list[Contacto]:
    """
    Filtra contactos por categoría (personal, trabajo, familia)[cite: 6, 13].
    Si se ingresa un valor no válido, genera un error 400[cite: 14].
    """
    # 1. Validamos que el texto recibido coincida con las opciones de nuestro Enum [cite: 14]
    categorias_validas = [c.value for c in CategoriaEnum]
    
    if categoria not in categorias_validas:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Categoría inválida. Valores permitidos: {', '.join(categorias_validas)}"
        )
    
    # 2. Filtramos y retornamos los elementos coincidentes [cite: 13]
    resultados = [c for c in contactos_db if c.categoria == categoria]
    return resultados


def crear_contacto(datos: ContactoCreate) -> Contacto:
    """
    Crea un nuevo contacto incluyendo el campo obligatorio de categoría[cite: 6, 9].
    """
    nuevo_id = 1 if not contactos_db else contactos_db[-1].id + 1

    # Corregido: cambiamos 'correo' por 'email' y agregamos 'categoria' según tus nuevos esquemas 
    nuevo_contacto = Contacto(
        id=nuevo_id,
        nombre=datos.nombre,
        telefono=datos.telefono,
        email=datos.email,
        categoria=datos.categoria
    )

    contactos_db.append(nuevo_contacto)
    return nuevo_contacto


def actualizar_contacto(contacto_id: int, datos: ContactoCreate) -> Contacto:
    """
    Actualiza un contacto existente reemplazando todos sus campos.
    """
    for indice, contacto in enumerate(contactos_db):
        if contacto.id == contacto_id:
            # Corregido: cambiamos 'correo' por 'email' y agregamos 'categoria' 
            contacto_actualizado = Contacto(
                id=contacto_id,
                nombre=datos.nombre,
                telefono=datos.telefono,
                email=datos.email,
                categoria=datos.categoria
            )

            contactos_db[indice] = contacto_actualizado
            return contacto_actualizado

    raise HTTPException(
        status_code=404,
        detail="Contacto no encontrado"
    )


def eliminar_contacto(contacto_id: int) -> dict:
    """
    Elimina un contacto de la lista según su id.
    """
    for indice, contacto in enumerate(contactos_db):
        if contacto.id == contacto_id:
            eliminado = contactos_db.pop(indice)
            return {
                "mensaje": "Contacto eliminado correctamente",
                "contacto": eliminado
            }

    raise HTTPException(
        status_code=404,
        detail="Contacto no encontrado"
    )


def buscar_contactos(texto: str) -> list[Contacto]:
    """
    Filtra contactos por nombre, teléfono o email.
    """
    texto_normalizado = texto.strip().lower()

    if not texto_normalizado:
        return contactos_db

    # Corregido: cambiamos la búsqueda en 'contacto.correo' por 'contacto.email'
    resultados = [
        contacto
        for contacto in contactos_db
        if texto_normalizado in contacto.nombre.lower()
        or texto_normalizado in contacto.telefono.lower()
        or texto_normalizado in contacto.email.lower()
    ]

    return resultados