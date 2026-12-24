import React from "react";
import { Button } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import Loader from "../../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../../commondata/usePermissions";
import { useGetSingleInventoryWithoutVariantQuery } from "../../../redux/features/inventory";
import "../../inventory-with-variant/inventory.css";

export default function ViewInventoryWithoutVariant() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermissions();
  const { data, isError, isLoading, isFetching } = useGetSingleInventoryWithoutVariantQuery(id);
  const inventory = data?.data || {};
  const stock = Number(inventory.stock_quantity);
  const out = inventory.isOutOfStock || !(stock > 0);
  const discount = Number(inventory.discount_percent);

  return (
    <>
      <PageHeader
        titles="Inventory"
        active={["View Inventory"]}
        items={["Home", "Inventory Without Variant List"]}
        links={["/dashboard", "/stocks/inventory-without-variant"]}
      />
      {isLoading || isFetching ? (
        <Loader />
      ) : isError ? (
        <p className="error">Unable to load this inventory record.</p>
      ) : (
        <>
          <div className="inv-hero">
            <div>
              <h4>{inventory.sku || "Inventory"}<span className={`inv-pill ${out ? "bad" : "ok"}`}>{out ? "Out of stock" : "In stock"}</span></h4>
              <small>Inventory without variant</small>
            </div>
            <div className="inv-hero-actions">
              <Button variant="light" onClick={() => navigate("/stocks/inventory-without-variant")}>Back to list</Button>
              {can("InventoryWithOutVariant", "edit") && (
                <Button variant="primary" onClick={() => navigate(`/inventory/edit-invertory-without-variant/${id}`)}><i className="fe fe-edit me-1"></i>Edit inventory</Button>
              )}
            </div>
          </div>
          <div className="inv-stats">
            <div className="inv-stat"><span>Selling price ($)</span><strong>{inventory.selling_price ?? "—"}</strong></div>
            <div className="inv-stat"><span>MRP ($)</span><strong>{inventory.mrp ?? "—"}</strong></div>
            <div className="inv-stat"><span>Discount</span><strong>{Number.isFinite(discount) ? `${discount.toFixed(2)}%` : "—"}</strong></div>
            <div className={`inv-stat ${out ? "bad" : ""}`}><span>Stock quantity</span><strong>{inventory.stock_quantity ?? "—"}</strong></div>
          </div>
          <div className="inv-card">
            <div className="inv-card-head"><h5>Details</h5></div>
            <div className="inv-card-body">
              <div className="inv-form-grid">
                <div className="inv-field"><label>SKU</label><div className="fw-semibold">{inventory.sku || "—"}</div></div>
                <div className="inv-field"><label>Out of stock</label><div className="fw-semibold">{inventory.isOutOfStock ? "Yes" : "No"}</div></div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
