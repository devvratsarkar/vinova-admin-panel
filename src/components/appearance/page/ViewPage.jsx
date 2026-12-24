import React from "react";
import { Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import bannerImage from "../../../assets/images/dashboard/image 144.png";
import DetailView from "../../common/DetailView";

/* Static placeholder record: this page is not connected to an API yet. */
const page = {
  page_title: "Landing Page",
  page_type: "Home Page",
  banner_image: bannerImage,
  status: "active",
  slug: "landing-page",
  content: "hello this is rohit joshi",
  meta_title: "lorem ipsium",
  meta_description: "lorem",
  og_tag: "lorem ipsium",
  schema_markup: "lorem ipsium",
};

export default function ViewPage() {
  const active = page.status === "active";

  return (
    <div>
      <Row className="align-items-center">
        <Col className="text-start">
          <PageHeader
            titles="Appearance"
            active={["View Page/"]}
            items={["Home", "Page"]}
            links={["/dashboard", "/appearance/page"]}
          />
        </Col>
        <Col className="text-end">
          <Link
            to="/appearance/page"
            className="btn btn-success text-white me-3"
          >
            View All Page
          </Link>
        </Col>
      </Row>

      <DetailView
        title={page.page_title}
        slug={page.slug}
        badges={[{ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" }]}
        images={[page.banner_image]}
        facts={[{ label: "Page type", value: page.page_type }]}
        groups={[
          {
            title: "SEO details",
            last: true,
            wide: true,
            items: [
              { label: "Meta title", value: page.meta_title },
              { label: "Meta description", value: page.meta_description },
              { label: "Meta keywords", value: page.meta_keywords },
              { label: "OG tags", value: page.og_tag },
              { label: "Schema markups", value: page.schema_markup },
            ],
          },
        ]}
        richText={[{ title: "Content", html: page.content }]}
      />
    </div>
  );
}
