import React from "react";
import "./OrderDetails.css";

export default function CustomerDetails({ singleOrder }) {
  const customer_details = singleOrder?.shipping_address;
  const address = [customer_details?.address_line_one, customer_details?.city, customer_details?.country, customer_details?.postal_code]
    .filter(Boolean)
    .join(", ") || "N/A";
  const blocks = [
    {
      title: "Customer",
      icon: "fe fe-user",
      items: [
        { label: "Name", value: singleOrder?.user?.name || "N/A" },
        { label: "Email", value: singleOrder?.user?.email || "N/A" },
        { label: "Phone", value: singleOrder?.user?.phone_number || "N/A" },
      ],
    },
    {
      // billing address is the same record as shipping, so it is shown once
      title: "Shipping & Billing Address",
      icon: "fe fe-map-pin",
      items: [
        { label: "Address", value: address },
        { label: "Phone", value: customer_details?.phone_number || "N/A" },
        { label: "Email", value: customer_details?.email || "N/A" },
      ],
    },
  ];

  return (
    <>
      {blocks.map((block) => (
        <section key={block.title} className="od-card">
          <div className="od-card-head"><h3><i className={block.icon}></i>{block.title}</h3></div>
          <div className="od-card-body">
            <dl className="od-facts">
              {block.items.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}
    </>
  );
}
