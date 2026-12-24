import React from "react";
import { Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import FaqsDatatable from "../../commondata/faqDataTable";
import { allow } from "../../commondata/permissions";

export default function FaqsDetails() {
    return (
        <>
            <Row className="align-items-center">
                <Col>
                    <PageHeader
                        titles="FAQs"
                        active="FAQs Details"
                        items={["Home"]}
                        links={["/dashboard"]}
                    />
                </Col>
                <Col className="text-end d-flex justify-content-end gap-1">
                    {allow("Faqs", "add") && (
                        <Link to="/cms/faqs/add" className="btn btn-primary me-3"><i className="fe fe-plus me-1"></i>
                            Add FAQs
                        </Link>
                    )}
                </Col>
            </Row>
            <Row>
                <Col>
                    <Card>
                        <Card.Body className="data_table">
                            <FaqsDatatable />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
}
