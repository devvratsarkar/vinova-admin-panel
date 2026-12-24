import React, { useEffect } from "react";
import { Button } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetProductInventoryVariantQuery, useGetInventoryAttributesQuery } from "../../redux/features/inventory";
import "./inventory.css";

/** Returns [{attr, value}] pairs describing a variant. */
const getVariantParts = (variant, allAttributes) => {
  if (Array.isArray(variant?.attributesMapped) && variant.attributesMapped.length > 0) {
    return variant.attributesMapped.map((item) => ({
      attr: item?.attribute?.attribute_name ?? "",
      value: item?.value?.attribute_name ?? "",
    }));
  }
  if (allAttributes?.length && Array.isArray(variant?.attribute) && Array.isArray(variant?.attribute_value)) {
    return variant.attribute.map((attrId, index) => {
      const attribute = allAttributes.find((a) => a._id === attrId);
      const valueId = variant.attribute_value[index];
      const valueObj = attribute?.values?.find((v) => v._id === valueId);
      return { attr: attribute?.attribute_name ?? "", value: valueObj?.attribute_name ?? valueId ?? "" };
    });
  }
  return variant?.variant ? [{ attr: "", value: variant.variant }] : [];
};

const num = (v) => (v === undefined || v === null || v === "" ? null : Number(v));

function ViewWithVarient() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermissions();

  const { data, isLoading, refetch } = useGetProductInventoryVariantQuery({ id, type });
  const { data: attributesData } = useGetInventoryAttributesQuery(id, { skip: !id });
  const variants = Array.isArray(data?.data) ? data.data : [];
  const allAttributes = attributesData?.data?.customFields ?? [];

  useEffect(() => { refetch(); }, [refetch]);

  const totalStock = variants.reduce((sum, v) => sum + (num(v.stock_quantity) || 0), 0);
  const outCount = variants.filter((v) => v.isOutOfStock || !(num(v.stock_quantity) > 0)).length;
  const prices = variants.map((v) => num(v.selling_price)).filter((v) => v !== null);
  const priceRange = prices.length ? (Math.min(...prices) === Math.max(...prices) ? `${Math.min(...prices)}` : `${Math.min(...prices)} – ${Math.max(...prices)}`) : "—";
  const canEdit = can("InventoryWithVariant", "edit");

  return (
    <>
      <PageHeader titles="Inventory" active="View Inventory" items={["Home", "Inventory List"]} links={["/dashboard", () => navigate(-1)]} />
      {isLoading ? <Loader /> : (
        <>
          <div className="inv-hero">
            <div>
              <h4>Inventory<span className="inv-pill">Size: {type}</span></h4>
              <small>{variants.length} variant{variants.length === 1 ? "" : "s"} for this size</small>
            </div>
            <div className="inv-hero-actions">
              <Button variant="light" onClick={() => navigate(-1)}>Back</Button>
              {canEdit && <Button variant="primary" onClick={() => navigate(`/inventor/edit-invertory-with-varient/${type}/${id}`)}><i className="fe fe-edit me-1"></i>Edit inventory</Button>}
            </div>
          </div>

          <div className="inv-stats">
            <div className="inv-stat"><span>Variants</span><strong>{variants.length}</strong></div>
            <div className="inv-stat"><span>Total stock</span><strong>{totalStock}</strong></div>
            <div className={`inv-stat ${outCount ? "bad" : ""}`}><span>Out of stock</span><strong>{outCount}</strong></div>
            <div className="inv-stat"><span>Selling price ($)</span><strong>{priceRange}</strong></div>
          </div>

          <div className="inv-card">
            <div className="inv-card-head"><h5>Variants</h5></div>
            {variants.length === 0 ? (
              <div className="inv-card-body text-muted">No variants added</div>
            ) : (
              <div className="table-responsive">
                <table className="inv-table">
                  <thead><tr><th>Variant</th><th>Images</th><th>SKU</th><th>Stock</th><th>Price ($)</th><th>Status</th></tr></thead>
                  <tbody>
                    {variants.map((variant, index) => {
                      const images = (Array.isArray(variant.image) ? variant.image : [variant.image]).filter(Boolean);
                      const stock = num(variant.stock_quantity);
                      const out = variant.isOutOfStock || !(stock > 0);
                      const mrp = num(variant.mrp);
                      const sell = num(variant.selling_price);
                      return (
                        <tr key={variant._id || index} className={out ? "is-out" : ""}>
                          <td>
                            <div className="inv-variant">
                              {getVariantParts(variant, allAttributes).map((p, i) => (
                                <span key={i}>{p.attr ? <>{p.attr}: <b>{p.value}</b></> : <b>{p.value}</b>}</span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <div className="inv-thumbs">
                              {images.length ? images.map((img, i) => <img key={i} src={img} alt="variant" />) : <span className="text-muted">—</span>}
                            </div>
                          </td>
                          <td>{variant.sku || "—"}</td>
                          <td><span className={`inv-stock ${stock === 0 ? "zero" : stock !== null && stock <= 5 ? "low" : ""}`}>{stock ?? "—"}</span></td>
                          <td className="inv-price">
                            <strong>{sell ?? "—"}</strong>
                            {mrp !== null && sell !== null && mrp > sell && <s>{mrp}</s>}
                          </td>
                          <td><span className={`inv-pill ${out ? "bad" : "ok"} ms-0`}>{out ? "Out of stock" : "In stock"}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default ViewWithVarient;
