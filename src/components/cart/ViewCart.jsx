import React from "react";
import { Button, Modal } from "react-bootstrap";
import { RxCross2 } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import productImage from "../../assets/images/dashboard/inventory.png";
import { closeModal } from "../../redux/slices/allModalSlice";
import { useGetSingleCartQuery } from "../../redux/features/cartAPIEndPoint";
import Loader from "../../layouts/layoutcomponents/loader";
import "../orders/OrderDetails.css";
import "../affiliate/AffiliateModal.css";

const money = (value) => Number(value || 0).toFixed(2);

export default function ViewCart() {
  const dispatch = useDispatch();
  const { isOpen, data } = useSelector((state) => state.allCommonModal);
  const { data: singleData, isLoading } = useGetSingleCartQuery(data?._id);

  const cart = singleData?.data || null;
  const user = cart?.user && typeof cart.user === "object" ? cart.user : null;
  const items = Array.isArray(cart?.orderItems) ? cart.orderItems : [];
  const currency = cart?.currencyCode || "";
  const customerName = user ? user.name || "N/A" : "Guest User";
  const address = cart?.shipping_address;
  const addressLine = address
    ? [address.address_line_one, address.city, address.state, address.country, address.postal_code].filter(Boolean).join(", ")
    : "";

  const extras = (item) =>
    [
      { label: "Lens", value: item?.lens_price },
      { label: "Filter", value: item?.filter_price },
      { label: "Thickness", value: item?.lens_thickness_price },
    ].filter((extra) => Number(extra.value) > 0);

  return (
    <>
      {isLoading && <Loader />}
      <Modal show={isOpen} size="xl" centered dialogClassName="am-wide" onHide={() => dispatch(closeModal())} className="am">
        <div className="am-head">
          <div>
            <h4>Cart Details</h4>
            <small>{cart?.createdAt ? `Created ${moment(cart.createdAt).format("DD MMM YYYY, hh:mm A")}` : ""}</small>
          </div>
          <button type="button" className="am-close" aria-label="Close" onClick={() => dispatch(closeModal())}><RxCross2 /></button>
        </div>

        <div className="am-body od">
          <div className="row g-3">
            <div className="col-lg-8">
              <section className="od-card mb-0">
                <div className="od-card-head"><h3>Products <span className="od-count">{items.length}</span></h3></div>
                {items.length === 0 && <div className="od-card-body text-muted">No items in this cart.</div>}
                {items.map((item, index) => (
                  <div className="od-item" key={item?._id || index}>
                    <div className="od-item-img">
                      <img src={item?.product?.featured_image || productImage} alt={item?.product?.name || "Product"} onError={(e) => { e.currentTarget.src = productImage; }} />
                    </div>
                    <div className="od-item-info">
                      <div className="od-item-name">{item?.product?.name || "N/A"}</div>
                      <div className="od-item-meta">Qty {item?.quantity || 0} × {currency} {money(item?.single_price)}</div>
                      {extras(item).length > 0 && (
                        <ul className="od-extras">
                          {extras(item).map((extra) => <li key={extra.label}><b>{extra.label}</b> · {currency} {money(extra.value)}</li>)}
                        </ul>
                      )}
                    </div>
                    <div className="od-item-price">
                      <strong>{currency} {money(item?.total)}</strong>
                      <small>Line total</small>
                    </div>
                  </div>
                ))}
              </section>
            </div>

            <div className="col-lg-4">
              <section className="od-card">
                <div className="od-card-head"><h3>Customer</h3></div>
                <div className="od-card-body">
                  <dl className="od-facts">
                    <div><dt>Name</dt><dd>{customerName}</dd></div>
                    <div><dt>Email</dt><dd>{user?.email || "N/A"}</dd></div>
                    <div><dt>Phone</dt><dd>{user?.phone_number || "N/A"}</dd></div>
                    {addressLine && <div><dt>Ship to</dt><dd>{addressLine}</dd></div>}
                  </dl>
                </div>
              </section>

              <section className="od-card mb-0">
                <div className="od-card-head"><h3>Summary</h3></div>
                <div className="od-totals">
                  {Number(cart?.discount_amount) > 0 && (
                    <div className="od-total-row discount"><span>Discount</span><span>- {currency} {money(cart.discount_amount)}</span></div>
                  )}
                  {cart?.coupon_code && (
                    <div className="od-total-row"><span>Coupon</span><span>{cart.coupon_code}</span></div>
                  )}
                  <div className="od-total-row grand"><span>Grand Total</span><span>{currency} {money(cart?.total_amount)}</span></div>
                </div>
              </section>
            </div>
          </div>
        </div>

        <div className="am-foot">
          <Button variant="light" onClick={() => dispatch(closeModal())}>Close</Button>
        </div>
      </Modal>
    </>
  );
}
