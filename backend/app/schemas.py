from pydantic import BaseModel, ConfigDict, Field, HttpUrl

class LoginIn(BaseModel):
    email: str
    password: str

class ProductIn(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    slug: str = Field(min_length=2, max_length=200, pattern=r"^[a-z0-9-]+$")
    description: str = ""
    category: str = Field(min_length=1, max_length=100)
    price: float = Field(gt=0)
    image_url: str = ""
    stock: int = Field(default=0, ge=0)
    active: bool = True

class ProductOut(ProductIn):
    id: int
    model_config = ConfigDict(from_attributes=True)
