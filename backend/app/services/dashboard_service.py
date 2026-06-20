from sqlalchemy.orm import Session

from app.repositories import CustomerRepository, OrderRepository, ProductRepository
from app.schemas import DashboardStats


class DashboardService:
    def __init__(self, db: Session) -> None:
        self.product_repo = ProductRepository(db)
        self.customer_repo = CustomerRepository(db)
        self.order_repo = OrderRepository(db)

    def get_stats(self) -> DashboardStats:
        return DashboardStats(
            total_products=self.product_repo.count(),
            total_customers=self.customer_repo.count(),
            total_orders=self.order_repo.count(),
            inventory_summary=self.product_repo.get_all(),
        )
