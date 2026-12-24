import React from "react";
import { Button, Modal } from "react-bootstrap";
import { RxCross2 } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import productImage from "../../assets/images/dashboard/inventory.png";
import { closeModal } from "../../redux/slices/allModalSlice";
import "../orders/OrderDetails.css";
import "../affiliate/AffiliateModal.css";

const show = (value) => (value === undefined || value === null || value === "" ? "N/A" : value);

export default function ViewWishlist() {
  const dispatch = useDispatch();
  const { isOpen, data } = useSelector((state) => state.allCommonModal);
  const product = data?.product;
  const inventory = Array.isArray(product?.Inventory) ? product.Inventory : [];
  const user = data?.user && typeof data.user === "object" ? data.user : null;
  const userName = user ? user.name || "N/A" : data?.user || "Guest";
  const close = () => dispatch(closeModal());
  const image = product?.featured_image;

  return (
    <Modal show={isOpen} size="xl" centered onHide={close} className="am" dialogClassName="am-wide">
      <div className="am-head">
        <div>
          <h4>Wishlist Details</h4>
          <small>{data?.createdAt ? `Added ${moment(data.createdAt).format("DD MMM YYYY, hh:mm A")}` : ""}</small>
        </div>
        <button type="button" className="am-close" aria-label="Close" onClick={close}><RxCross2 /></button>
      </div>

      <div className="am-body od">
        <div className="row g-3">
          <div className="col-lg-8">
            <section className="od-card">
              <div className="od-card-head"><h3>Product</h3></div>
              <div className="od-item">
                <div className="od-item-img">
                  <img src={image || productImage} alt={product?.name || "Product"} onError={(e) => { e.currentTarget.src = productImage; }} />
                </div>
                <div className="od-item-info">
                  <div className="od-item-name">{show(product?.name)}</div>
                  <div className="od-item-meta">{[data?.type, product?.gender, product?.material].filter(Boolean).join(" · ") || "No more details"}</div>
                </div>
              </div>
            </section>

            <section className="od-card mb-0">
              <div className="od-card-head"><h3>Inventory / Pricing <span className="od-count">{inventory.length}</span></h3></div>
              {inventory.length === 0 ? (
                <div className="od-card-body text-muted">No inventory information available.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table mb-0 align-middle">
                    <thead><tr><th>Variant</th><th>Size</th><th>Selling price</th><th>MRP</th><th>Stock</th></tr></thead>
                    <tbody>
                      {inventory.map((item, index) => (
                        <tr key={item._id || item.id || index}>
                          <td>{show(item.variant)}</td>
                          <td>{show(item.size)}</td>
                          <td>{show(item.selling_price)}</td>
                          <td>{show(item.mrp)}</td>
                          <td>{show(item.stock_quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <div className="col-lg-4">
            <section className="od-card mb-0">
              <div className="od-card-head"><h3>Customer</h3></div>
              <div className="od-card-body">
                <dl className="od-facts">
                  <div><dt>Name</dt><dd>{userName}</dd></div>
                  <div><dt>Email</dt><dd>{show(user?.email)}</dd></div>
                  <div><dt>Phone</dt><dd>{show(user?.phone_number)}</dd></div>
                  {data?.guest_user && <div><dt>Guest ID</dt><dd>{data.guest_user}</dd></div>}
                  {user && <div><dt>Account</dt><dd>{user.status ? "Active" : "Inactive"}</dd></div>}
                  <div><dt>Wishlist ID</dt><dd>{show(data?.id)}</dd></div>
                </dl>
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="am-foot">
        <Button variant="light" onClick={close}>Close</Button>
      </div>
    </Modal>
  );
}
