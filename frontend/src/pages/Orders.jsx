import { useMemo, useState } from "react";
import { Plus, Trash2, ShoppingBag } from "lucide-react";
import { api } from "../services/api";
import { useAsyncData } from "../hooks/useAsyncData";
import { useToast } from "../hooks/useToast";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";

export default function Orders() {
  const { showToast } = useToast();
  const { data: orders, loading, error, reload } = useAsyncData(() => api.getOrders(), []);
  const { data: products, reload: reloadProducts } = useAsyncData(() => api.getProducts(), []);
  const { data: customers } = useAsyncData(() => api.getCustomers(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [lineItems, setLineItems] = useState([{ product_id: "", quantity: 1 }]);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const orderTotal = useMemo(() => {
    if (!products) return 0;
    return lineItems.reduce((sum, item) => {
      const product = products.find((p) => p.id === Number(item.product_id));
      if (!product) return sum;
      return sum + Number(product.price) * Number(item.quantity || 0);
    }, 0);
  }, [lineItems, products]);

  const openCreate = () => {
    setCustomerId("");
    setLineItems([{ product_id: "", quantity: 1 }]);
    setFormErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!customerId) errors.customer = "Select a customer";
    if (lineItems.length === 0) errors.items = "Add at least one product";
    lineItems.forEach((item, i) => {
      if (!item.product_id) errors[`product_${i}`] = "Select a product";
      if (!item.quantity || Number(item.quantity) <= 0) {
        errors[`qty_${i}`] = "Quantity must be greater than 0";
      }
    });
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.createOrder({
        customer_id: Number(customerId),
        items: lineItems.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
      });
      showToast("Order created successfully");
      setModalOpen(false);
      reload();
      reloadProducts();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const updateLineItem = (index, field, value) => {
    setLineItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addLineItem = () => {
    setLineItems((prev) => [...prev, { product_id: "", quantity: 1 }]);
  };

  const removeLineItem = (index) => {
    if (lineItems.length === 1) return;
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  };

  if (loading) return <LoadingSpinner label="Loading orders..." />;
  if (error) return <div className="error-banner">{error}</div>;

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <h1>Orders</h1>
          <p>Create and view customer orders</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> Create Order
        </button>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {!orders || orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>#{order.id}</strong>
                    </td>
                    <td>{order.customer.name}</td>
                    <td>
                      {order.items.map((item) => (
                        <div key={item.id} className="order-item-line">
                          {item.product.name} x{item.quantity}
                        </div>
                      ))}
                    </td>
                    <td>${Number(order.total_amount).toFixed(2)}</td>
                    <td>{new Date(order.created_at).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Create Order" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="customer">Customer *</label>
            <select
              id="customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">Select customer</option>
              {(customers || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
            {formErrors.customer && <span className="field-error">{formErrors.customer}</span>}
          </div>

          <div className="form-section">
            <div className="form-section-header">
              <h3>Order Items</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addLineItem}>
                <Plus size={16} /> Add Item
              </button>
            </div>

            {lineItems.map((item, index) => {
              const selectedProduct = (products || []).find(
                (p) => p.id === Number(item.product_id)
              );
              return (
                <div key={index} className="line-item-row">
                  <div className="form-group flex-2">
                    <label>Product *</label>
                    <select
                      value={item.product_id}
                      onChange={(e) => updateLineItem(index, "product_id", e.target.value)}
                    >
                      <option value="">Select product</option>
                      {(products || []).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ${Number(p.price).toFixed(2)} (Stock: {p.stock_quantity})
                        </option>
                      ))}
                    </select>
                    {formErrors[`product_${index}`] && (
                      <span className="field-error">{formErrors[`product_${index}`]}</span>
                    )}
                  </div>
                  <div className="form-group flex-1">
                    <label>Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(index, "quantity", e.target.value)}
                    />
                    {formErrors[`qty_${index}`] && (
                      <span className="field-error">{formErrors[`qty_${index}`]}</span>
                    )}
                  </div>
                  <div className="line-item-subtotal">
                    {selectedProduct
                      ? `$${(Number(selectedProduct.price) * Number(item.quantity || 0)).toFixed(2)}`
                      : "—"}
                  </div>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => removeLineItem(index)}
                    disabled={lineItems.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="order-summary">
            <ShoppingBag size={20} />
            <span>Order Total</span>
            <strong>${orderTotal.toFixed(2)}</strong>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Creating..." : "Create Order"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
