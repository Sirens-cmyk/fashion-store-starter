from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select
from .config import settings
from .database import Base, engine, get_db
from .models import Product
from .schemas import LoginIn, ProductIn, ProductOut
from .security import verify_password, create_access_token, require_admin

app = FastAPI(title=settings.app_name, version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.on_event("startup")
def startup():
    # Development convenience only. Use Alembic migrations for production releases.
    if settings.app_env == "development":
        Base.metadata.create_all(bind=engine)

@app.get("/health")
def health():
    return {"status": "ok", "environment": settings.app_env}

@app.post("/api/admin/login")
def admin_login(data: LoginIn):
    if data.email.lower() != settings.admin_email.lower() or not verify_password(data.password, settings.admin_password_hash):
        raise HTTPException(status_code=401, detail="ایمیل یا رمز عبور اشتباه است")
    return {"access_token": create_access_token(settings.admin_email), "token_type": "bearer"}

@app.get("/api/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)):
    return db.scalars(select(Product).where(Product.active.is_(True)).order_by(Product.id.desc())).all()

@app.post("/api/admin/products", response_model=ProductOut)
def create_product(data: ProductIn, db: Session = Depends(get_db), _: str = Depends(require_admin)):
    if db.scalar(select(Product).where(Product.slug == data.slug)):
        raise HTTPException(status_code=409, detail="این شناسه محصول قبلاً ثبت شده است")
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@app.put("/api/admin/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, data: ProductIn, db: Session = Depends(get_db), _: str = Depends(require_admin)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="محصول پیدا نشد")
    duplicate = db.scalar(select(Product).where(Product.slug == data.slug, Product.id != product_id))
    if duplicate:
        raise HTTPException(status_code=409, detail="این شناسه محصول تکراری است")
    for key, value in data.model_dump().items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product

@app.delete("/api/admin/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db), _: str = Depends(require_admin)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="محصول پیدا نشد")
    db.delete(product)
    db.commit()
    return {"deleted": True}

@app.post("/api/checkout")
def checkout_disabled():
    raise HTTPException(status_code=501, detail="پرداخت تا زمان اتصال و تأیید درگاه معتبر فعال نیست")
