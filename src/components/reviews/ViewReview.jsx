import React from "react";
import { Row, Col } from "react-bootstrap";
import { useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import DetailView from "../common/DetailView";
import { usePermissions } from "../../commondata/usePermissions";

export default function ViewReview() {
  const { type, id } = useParams();
  const { can } = usePermissions();

  // No single-review API is connected yet, so the record is empty.
  const single_review = null;

  const status = single_review ? single_review.status || "Pending" : null;
  const tone = { approved: "success", pending: "warning", rejected: "danger" }[status?.toLowerCase()] || "neutral";

  return (
    <div>
      <Row className="align-items-center">
        <Col className="text-start">
          <PageHeader
            titles="View Review"
            active="View Review"
            items={["Home", `${type} Reviews`]}
            links={["/dashboard", "/reviews"]}
          />
        </Col>
      </Row>

      <DetailView
        title={`${type} review`}
        badges={status ? [{ label: status, tone }] : []}
        editTo={can("Review", "edit") ? `/reviews/edit/${type}/${id}` : null}
        highlight={{ label: "Rating", value: single_review?.rating }}
        facts={[
          { label: "User", value: single_review?.user_id?.name },
          { label: "Type", value: single_review?.type },
          { label: "Item", value: single_review?.itemId?.name },
          { label: "Status", value: status },
        ]}
        richText={[{ title: "Review text", html: single_review?.text }]}
      />
    </div>
  );
}
