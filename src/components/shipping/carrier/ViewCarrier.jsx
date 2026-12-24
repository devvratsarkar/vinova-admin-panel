import React from "react";
import { Link, useParams } from "react-router-dom";
import { Row, Col } from "react-bootstrap";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import Loader from "../../../layouts/layoutcomponents/loader";
import DetailView from "../../common/DetailView";
import { usePermissions } from "../../../commondata/usePermissions";
import { useGetSingleCarrierQuery } from "../../../redux/features/shippingZoneEndPoints";

export default function ViewCarrier() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isError, isLoading, isFetching } = useGetSingleCarrierQuery(id);
  const carrier = data?.data || {};

  return (
    <>
      <Row className="align-items-center">
        <Col className="text-start">
          <PageHeader titles="Shipping Carrier" active={["View Carrier/"]} items={["Home", "Carrier List"]} links={["/dashboard", "/shipping/carrier"]} />
        </Col>
        <Col className="text-end">
          <Link to="/shipping/carrier" className="btn btn-success text-white me-3" >View All Carriers</Link>
        </Col>
      </Row>

      {isLoading || isFetching ? (
        <Loader />
      ) : isError ? (
        <p className="error">Unable to load this carrier.</p>
      ) : (
        <DetailView
          title={carrier.name}
          badges={data?.data ? [{ label: carrier.status ? "Active" : "Inactive", tone: carrier.status ? "success" : "neutral" }] : []}
          editTo={can("Carrier", "edit") ? `/shipping/carrier/edit-carrier/${id}` : null}
          images={[carrier.logo]}
          facts={[
            { label: "Tracking URL", value: carrier.tracking_url },
            { label: "Phone", value: carrier.phone },
            { label: "Email", value: carrier.email },
          ]}
        />
      )}
    </>
  );
}
