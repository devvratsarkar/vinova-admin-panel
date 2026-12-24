import React from "react";
import { Button, Card } from "react-bootstrap";
import { useDispatch } from "react-redux";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import { openModal } from "../../../redux/slices/allModalSlice";
import { useGetAllZonesQuery } from "../../../redux/features/shippingZoneEndPoints";
import Loader from "../../../layouts/layoutcomponents/loader";
import Error from "../../../layouts/layoutcomponents/Error";
import { hasPermission } from "../../../commondata/permissions";
import "./ShippingZone.css";

export default function ShippingZone() {
  const dispatch = useDispatch();
  const { data, isError, error, isLoading, isFetching } = useGetAllZonesQuery();
  if (isError) return <Error error_mes={error} />;

  const role = localStorage.getItem("role");
  const permissions = JSON.parse(localStorage.getItem("permissions"));
  const can = (action) => hasPermission(role, permissions, "ShippingZone", action);
  const showAdd = can("add");
  const showEdit = can("edit");
  const showDelete = can("delete");

  const zones = Array.isArray(data?.data) ? data.data : [];
  const open = (componentName, payload) => dispatch(openModal({ componentName, data: payload }));

  return (
    <>
      <PageHeader titles="Shipping Zone" active="Shipping Zone List" items={["Home"]} links={["/dashboard"]} />
      {(isLoading || isFetching) && <Loader />}

      <div className="sz-top">
        <h5>
          Shipping zones
          <small>{zones.length} zone{zones.length === 1 ? "" : "s"} · each zone has countries it ships to and the rates charged</small>
        </h5>
        {showAdd && (
          <Button variant="primary" onClick={() => open("AddZone")}><i className="fe fe-plus me-1"></i>Add Zone</Button>
        )}
      </div>

      {!isLoading && zones.length === 0 && (
        <Card><Card.Body><div className="sz-empty">No zones yet.{showAdd && <Button variant="link" onClick={() => open("AddZone")}>Create your first zone</Button>}</div></Card.Body></Card>
      )}

      {zones.map((item, index) => {
        const zone = item?._doc || {};
        const countries = item?.countries || [];
        const rates = item?.rates || [];
        return (
          <div className="sz-zone" key={zone._id || zone.id || index}>
            <div className="sz-zone-head">
              <div className="sz-zone-title">
                <i className="fa fa-map-marker"></i>
                <div>
                  <h6>{zone.name || "Unnamed zone"} <span className={`sz-badge ${zone.status ? "on" : "off"}`}>{zone.status ? "Active" : "Inactive"}</span></h6>
                  <small>{countries.length} countr{countries.length === 1 ? "y" : "ies"} · {rates.length} rate{rates.length === 1 ? "" : "s"}</small>
                </div>
              </div>
              <div className="sz-zone-actions">
                {showEdit && <Button size="sm" variant="light" onClick={() => open("EditZone", item)}><i className="fa fa-pencil me-1"></i>Edit zone</Button>}
                {showDelete && (
                  <Button size="sm" variant="outline-danger" onClick={() => open("DeleteZoneModal", { id: zone.id, url: "delete-zone" })}>
                    <i className="fa fa-trash me-1"></i>Delete
                  </Button>
                )}
              </div>
            </div>

            <div className="sz-body">
              <div className="sz-col">
                <div className="sz-col-head">
                  <h6>Countries</h6>
                  {showEdit && <button type="button" className="sz-add" onClick={() => open("AddZone", item)}>+ Add country</button>}
                </div>
                {countries.length === 0 && <div className="sz-empty">No country added to this zone.</div>}
                {countries.map((country, i) => {
                  const c = country?._doc || {};
                  const full = Number(c.avl_states) >= Number(c.total_states);
                  return (
                    <div className="sz-row" key={c._id || i}>
                      <div className="sz-row-main">
                        <div className="sz-row-name">{c.country_name}</div>
                        <div className={`sz-row-sub ${full ? "sz-states-full" : "sz-states-part"}`}>{c.avl_states} of {c.total_states} states selected</div>
                      </div>
                      <div className="sz-row-actions">
                        {showEdit && <button type="button" className="sz-icon" title="Choose states" onClick={() => open("SelectStates", country)}><i className="fa fa-pencil"></i></button>}
                        {showDelete && (
                          <button type="button" className="sz-icon danger" title="Remove country" onClick={() => open("DeleteZoneModal", { id: c._id || zone._id, url: "delete-shipping-country" })}>
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="sz-col">
                <div className="sz-col-head">
                  <h6>Shipping rates</h6>
                  <button type="button" className="sz-add" onClick={() => open("AddRate", item)}>+ Add rate</button>
                </div>
                {rates.length === 0 && <div className="sz-empty">No shipping rate yet. Customers cannot be charged shipping in this zone.</div>}
                {rates.map((rate, i) => (
                  <div className="sz-row" key={rate.id || i}>
                    <div className="sz-row-main">
                      <div className="sz-row-name">{rate.name}<span className="sz-chip">Rate {rate.rate}</span></div>
                      <div className="sz-row-sub">
                        {rate.mini_order}g – {rate.max_order}g · {rate?.carrier_id?.name || "No carrier"} · {rate.delivery_takes} day{Number(rate.delivery_takes) === 1 ? "" : "s"}
                      </div>
                    </div>
                    <div className="sz-row-actions">
                      {showEdit && <button type="button" className="sz-icon" title="Edit rate" onClick={() => open("EditRate", { rate, item })}><i className="fa fa-pencil"></i></button>}
                      {showDelete && (
                        <button type="button" className="sz-icon danger" title="Remove rate" onClick={() => open("DeleteZoneModal", { id: rate?.id, url: "delete-rate" })}>
                          <i className="fa fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
