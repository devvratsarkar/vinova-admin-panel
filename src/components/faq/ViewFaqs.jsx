import React from "react";
import { Col, Row } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import useLangTabs from "../../hooks/useLangTabs";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleFaqQuery } from "../../redux/features/faqAPIEndPoint";
import "../inventory-with-variant/inventory.css";
import "../blogs/BlogForm.css";

export default function ViewFaqs() {
  const { id } = useParams();
  const { activeTab } = useLangTabs();
  const { can } = usePermissions();
  const { data, isLoading } = useGetSingleFaqQuery(id);
  // the API returns one FAQ; older/translated responses may wrap it in an array
  const raw = data?.data;
  const faq = (Array.isArray(raw) ? raw[0] : raw) || {};
  const active = faq.status === true || faq.status === "true";

  return (
    <>
      <Row>
        <Col>
          <PageHeader titles={`FAQs (${activeTab?.toUpperCase()})`} active="View FAQs" items={["Home", "FAQs Details"]} links={["/dashboard", "/cms/faqs"]} />
        </Col>
      </Row>

      {isLoading ? (
        <Loader />
      ) : (
        <>
          <div className="inv-hero">
            <div>
              <h4>FAQ{faq.status !== undefined && <span className={`inv-pill ${active ? "ok" : "bad"}`}>{active ? "Active" : "Inactive"}</span>}</h4>
              <small>{faq.updatedAt ? `Last updated ${new Date(faq.updatedAt).toLocaleDateString()}` : ""}</small>
            </div>
            <div className="inv-hero-actions">
              <Link to="/cms/faqs" className="btn btn-light">Back</Link>
              {can("Faqs", "edit") && <Link to={`/cms/faqs/edit/${id}`} className="btn btn-primary"><i className="fe fe-edit me-1"></i>Edit FAQ</Link>}
            </div>
          </div>
          <section className="bf-card">
            <div className="bf-card-head"><h5>Question</h5></div>
            <div className="bf-card-body"><p className="mb-0 fw-semibold" style={{ fontSize: 16, color: "#1d2547", whiteSpace: "pre-wrap" }}>{faq.question || "—"}</p></div>
          </section>
          <section className="bf-card">
            <div className="bf-card-head"><h5>Answer</h5></div>
            <div className="bf-card-body">
              {faq.answer ? <div className="rich-text" dangerouslySetInnerHTML={{ __html: faq.answer }} /> : <span className="text-muted">No answer added.</span>}
            </div>
          </section>
        </>
      )}
    </>
  );
}
