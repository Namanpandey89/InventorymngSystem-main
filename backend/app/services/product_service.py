from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.exceptions import commit_or_409, not_found
from app.models import Product
from app.repositories import ProductRepository
from app.schemas import ProductCreate, ProductUpdate


class ProductService:
    def __init__(self, db: Session) -> None:
        self.repo = ProductRepository(db)
        self.db = db

    def list_products(self) -> list[Product]:
        return self.repo.get_all()

    def get_product(self, product_id: int) -> Product:
        product = self.repo.get_by_id(product_id)
        if product is None:
            raise not_found("Product")
        return product

    def create_product(self, payload: ProductCreate) -> Product:
        product = Product(**payload.model_dump())
        self.repo.create(product)
        commit_or_409(self.db, "Product SKU already exists.")
        self.db.refresh(product)
        return product

    def update_product(self, product_id: int, payload: ProductUpdate) -> Product:
        product = self.get_product(product_id)
        for key, value in payload.model_dump().items():
            setattr(product, key, value)
        product.updated_at = datetime.now(UTC)
        commit_or_409(self.db, "Product SKU already exists.")
        self.db.refresh(product)
        return product

    def delete_product(self, product_id: int) -> None:
        product = self.get_product(product_id)
        self.repo.delete(product)
        commit_or_409(self.db, "Product cannot be deleted because it is used in orders.")
