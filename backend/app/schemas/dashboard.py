from pydantic import BaseModel

from app.schemas.product import ProductRead


class DashboardStats(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    inventory_summary: list[ProductRead]
