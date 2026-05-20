from enum import Enum
from pydantic import BaseModel

# 1. Definimos las categorías permitidas por la tarea
class CategoriaEnum(str, Enum):
    personal = "personal"
    trabajo = "trabajo"
    familia = "familia"

# 2. Modificamos tus modelos para agregar el campo obligatorio 'categoria'
class ContactoBase(BaseModel):
    nombre: str
    telefono: str
    email: str
    categoria: CategoriaEnum  # <-- Agrega esta línea

class ContactoCreate(ContactoBase):
    pass

class Contacto(ContactoBase):
    id: int

    class Config:
        from_attributes = True  # O orm_mode = True si usas Pydantic v1