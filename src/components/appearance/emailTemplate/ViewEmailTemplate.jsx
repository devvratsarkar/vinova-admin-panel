import React from "react";
import { Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import DetailView from "../../common/DetailView";

/* Static placeholder record: this page is not connected to an API yet. */
const template = {
  name: "test template",
  template_type: "plain text",
  template_for: "website",
  status: "Active",
  sender_name: "Rahul Sharma",
  sender_email: "rahulSharma123@gmail.com",
  subject: "testing",
  short_codes: "123456",
  body: "hello world",
};

export default function ViewEmailTemplate() {
  const active = template.status.toLowerCase() === "active";

  return (
    <div>
      <Row className="align-items-center">
        <Col className="text-start">
          <PageHeader
            titles="Appearance"
            active={["View"]}
            items={["Home", "Email Template"]}
            links={["/dashboard", "/appearance/email-template"]}
          />
        </Col>
        <Col className="text-end">
          <Link
            to="/appearance/email-template"
            className="btn btn-success text-white me-3"
          >
            View All Templates
          </Link>
        </Col>
      </Row>

      <DetailView
        title={template.name}
        badges={[{ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" }]}
        highlight={{ label: "Subject", value: template.subject }}
        facts={[
          { label: "Template type", value: template.template_type },
          { label: "Template for", value: template.template_for },
          { label: "Sender name", value: template.sender_name },
          { label: "Sender email", value: template.sender_email },
          { label: "Short code", value: template.short_codes },
        ]}
        richText={[{ title: "Body", html: template.body }]}
      />
    </div>
  );
}
