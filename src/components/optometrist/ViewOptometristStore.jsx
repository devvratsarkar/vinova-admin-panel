import React from "react";
import { Row, Col } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { State } from "country-state-city";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import DetailView from "../common/DetailView";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleOptometristStoreQuery } from "../../redux/features/optometristAPIEndPoint";

const toTime = (value) => (value ? value.split("T")[1]?.slice(0, 5) || "" : "");

export default function ViewOptometristStore() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetSingleOptometristStoreQuery(id);
  const store = data?.data || {};

  const presence = State.getAllStates()
    .filter((state) => store.our_presence?.includes(state.name))
    .map((state) => `${state.name}, ${state.countryCode}`)
    .join("; ");

  const mapLink = /^https?:\/\//i.test(store.map_link || "") ? (
    <a href={store.map_link} target="_blank" rel="noopener noreferrer">{store.map_link}</a>
  ) : (
    store.map_link
  );

  const badges = [];
  if (data?.data) {
    const active = store.status !== false && store.status !== "false";
    badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
  }

  return (
    <>
      <Row className="align-items-center">
        <Col className="text-start">
          <PageHeader
            titles="Optometrist Store"
            active="View Optometrist Store"
            items={["Home", "Optometrist Store List"]}
            links={["/dashboard", "/optometrist/all-stores"]}
          />
        </Col>
      </Row>

      {isLoading ? (
        <Loader />
      ) : (
        <DetailView
          title={store.name}
          badges={badges}
          editTo={can("Accessories", "edit") ? `/optometrist/store/edit/${id}` : null}
          images={[store.image]}
          facts={[
            { label: "Phone number", value: store.phone_number },
            { label: "Open at", value: toTime(store.open_at) },
            { label: "Close at", value: toTime(store.close_at) },
            { label: "Services", value: (store.services || []).join(", ") },
            { label: "Our presence", value: presence },
          ]}
          groups={[
            {
              title: "Location",
              items: [
                { label: "Address", value: store.address },
                { label: "Latitude", value: store.lat },
                { label: "Longitude", value: store.long },
                { label: "Map link", value: mapLink },
              ],
            },
            {
              title: "About the store",
              wide: true,
              items: [{ label: "Description", value: store.description }],
            },
          ]}
        />
      )}
    </>
  );
}
