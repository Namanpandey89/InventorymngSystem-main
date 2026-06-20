from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models import Order, OrderItem


class OrderRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_all(self) -> list[Order]:
        return list(
            self.db.scalars(
                select(Order)
                .order_by(Order.created_at.desc())
                .options(
                    selectinload(Order.customer),
                    selectinload(Order.items).selectinload(OrderItem.product),
                )
            )
        )

    def get_by_id(self, order_id: int) -> Order | None:
        return self.db.scalar(
            select(Order)
            .where(Order.id == order_id)
            .options(
                selectinload(Order.customer),
                selectinload(Order.items).selectinload(OrderItem.product),
            )
        )

    def create(self, order: Order) -> Order:
        self.db.add(order)
        return order

    def count(self) -> int:
        return self.db.scalar(select(func.count()).select_from(Order)) or 0
