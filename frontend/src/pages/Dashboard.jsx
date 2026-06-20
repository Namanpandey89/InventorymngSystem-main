import { Package, Users, ShoppingCart, AlertTriangle } from "lucide-react";
import { api } from "../services/api";
import { useAsyncData } from "../hooks/useAsyncData";
import LoadingSpinner from "../components/LoadingSpinner";

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data, loading, error } = useAsyncData(() => api.getDashboardStats(), []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;
  if (error) return <div className="error-banner">{error}</div>;

  const lowStock = data.inventory_summary.filter((p) => p.stock_quantity <= 5);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your inventory and orders</p>
      </div>

      <div className="stats-grid">
        <StatCard icon={Package} label="Total Products" value={data.total_products} color="blue" />
        <StatCard icon={Users} label="Total Customers" value={data.total_customers} color="green" />
        <StatCard icon={ShoppingCart} label="Total Orders" value={data.total_orders} color="purple" />
        <StatCard icon={AlertTriangle} label="Low Stock Items" value={lowStock.length} color="orange" />
      </div>

      <div className="card">
        <div className="card-header">
          <h2>Inventory Summary</h2>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.inventory_summary.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    No products yet. Add products to track inventory.
                  </td>
                </tr>
              ) : (
                data.inventory_summary.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>
                      <code>{product.sku}</code>
                    </td>
                    <td>${Number(product.price).toFixed(2)}</td>
                    <td>{product.stock_quantity}</td>
                    <td>
                      <span
                        className={`badge ${
                          product.stock_quantity === 0
                            ? "badge-danger"
                            : product.stock_quantity <= 5
                              ? "badge-warning"
                              : "badge-success"
                        }`}
                      >
                        {product.stock_quantity === 0
                          ? "Out of Stock"
                          : product.stock_quantity <= 5
                            ? "Low Stock"
                            : "In Stock"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
