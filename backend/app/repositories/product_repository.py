from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Product


class ProductRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_all(self) -> list[Product]:
        return list(self.db.scalars(select(Product).order_by(Product.name)))

    def get_by_id(self, product_id: int) -> Product | None:
        return self.db.get(Product, product_id)

    def get_by_sku(self, sku: str) -> Product | None:
        return self.db.scalar(select(Product).where(Product.sku == sku))

    def get_by_ids_for_update(self, product_ids: list[int]) -> list[Product]:
        return list(
            self.db.scalars(
                select(Product).where(Product.id.in_(product_ids)).with_for_update()
            )
        )

    def create(self, product: Product) -> Product:
        self.db.add(product)
        return product

    def delete(self, product: Product) -> None:
        self.db.delete(product)

    def count(self) -> int:
        return self.db.scalar(select(func.count()).select_from(Product)) or 0
