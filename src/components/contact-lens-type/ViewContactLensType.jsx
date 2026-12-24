import React from "react";
import { Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import ViewContactLensTypeForm from "./ViewContactLensTypeForm";

export default function ViewContactLensType() {
    return (
        <>
            <Row className="align-items-center">
                <Col>
                    <PageHeader
                        titles="Contact Lens Type"
                        active="View Contact Lens Type"
                        items={["Home", "Contact Lens Type List"]}
                        links={["/dashboard", "/catalogue/contact-lens-type"]}
                    />
                </Col>
                <Col className="text-end">
                    <Link to="/catalogue/contact-lens-type" className="btn btn-success text-white me-2">
                        Back to List
                    </Link>
                </Col>
            </Row>
            <ViewContactLensTypeForm />
        </>
    );
}
