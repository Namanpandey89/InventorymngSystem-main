from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database.database import Base, engine
from app.routes import customers, dashboard, orders, products


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


def create_application(create_tables: bool = True) -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title="Inventra System API",
        description="Production-ready Inventory & Order Management System",
        version="1.0.0",
        lifespan=lifespan if create_tables else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.backend_cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(products.router, prefix="/api")
    app.include_router(customers.router, prefix="/api")
    app.include_router(orders.router, prefix="/api")
    app.include_router(dashboard.router, prefix="/api")

    @app.get("/health", tags=["Health"])
    def health() -> dict[str, str]:
        return {"status": "ok", "environment": settings.environment}

    return app


app = create_application()
