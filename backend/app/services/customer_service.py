from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.exceptions import commit_or_409, not_found
from app.models import Customer
from app.repositories import CustomerRepository
from app.schemas import CustomerCreate, CustomerUpdate


class CustomerService:
    def __init__(self, db: Session) -> None:
        self.repo = CustomerRepository(db)
        self.db = db

    def list_customers(self) -> list[Customer]:
        return self.repo.get_all()

    def get_customer(self, customer_id: int) -> Customer:
        customer = self.repo.get_by_id(customer_id)
        if customer is None:
            raise not_found("Customer")
        return customer

    def create_customer(self, payload: CustomerCreate) -> Customer:
        customer = Customer(**payload.model_dump())
        self.repo.create(customer)
        commit_or_409(self.db, "Customer email already exists.")
        self.db.refresh(customer)
        return customer

    def update_customer(self, customer_id: int, payload: CustomerUpdate) -> Customer:
        customer = self.get_customer(customer_id)
        for key, value in payload.model_dump().items():
            setattr(customer, key, value)
        customer.updated_at = datetime.now(UTC)
        commit_or_409(self.db, "Customer email already exists.")
        self.db.refresh(customer)
        return customer

    def delete_customer(self, customer_id: int) -> None:
        customer = self.get_customer(customer_id)
        self.repo.delete(customer)
        commit_or_409(self.db, "Customer cannot be deleted because they have orders.")
