from collections import defaultdict
from decimal import Decimal

from sqlalchemy.orm import Session

from app.exceptions import conflict, not_found
from app.models import Order, OrderItem
from app.repositories import CustomerRepository, OrderRepository, ProductRepository
from app.schemas import OrderCreate


class OrderService:
    def __init__(self, db: Session) -> None:
        self.order_repo = OrderRepository(db)
        self.product_repo = ProductRepository(db)
        self.customer_repo = CustomerRepository(db)
        self.db = db

    def list_orders(self) -> list[Order]:
        return self.order_repo.get_all()

    def get_order(self, order_id: int) -> Order:
        order = self.order_repo.get_by_id(order_id)
        if order is None:
            raise not_found("Order")
        return order

    def create_order(self, payload: OrderCreate) -> Order:
        customer = self.customer_repo.get_by_id(payload.customer_id)
        if customer is None:
            raise not_found("Customer")

        requested_quantities: dict[int, int] = defaultdict(int)
        for item in payload.items:
            requested_quantities[item.product_id] += item.quantity

        product_ids = list(requested_quantities)
        product_rows = self.product_repo.get_by_ids_for_update(product_ids)
        products = {product.id: product for product in product_rows}

        missing_ids = [pid for pid in product_ids if pid not in products]
        if missing_ids:
            raise not_found("Product")

        for product_id, requested_quantity in requested_quantities.items():
            product = products[product_id]
            if product.stock_quantity < requested_quantity:
                raise conflict("Insufficient stock available")

        order = Order(customer_id=customer.id, total_amount=Decimal("0.00"))
        self.order_repo.create(order)
        self.db.flush()

        total = Decimal("0.00")
        for product_id, requested_quantity in requested_quantities.items():
            product = products[product_id]
            product.stock_quantity -= requested_quantity
            self.db.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    quantity=requested_quantity,
                    price_at_purchase=product.price,
                )
            )
            total += product.price * requested_quantity

        order.total_amount = total
        self.db.commit()
        return self.get_order(order.id)
