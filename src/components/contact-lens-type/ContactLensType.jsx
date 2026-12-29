import React, { useState } from "react";
import { Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { ContactLensTypeDataTable } from "../../commondata/contactLensTypeDataTable";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import { allow } from "../../commondata/permissions";
import { TrashButton } from "../common/ListFilters";

export default function ContactLensType() {
    const [viewingTrash, setViewingTrash] = useState(false);
    return (
        <>
            <Row className="align-items-center">
                <Col>
                    <PageHeader
                        titles="Contact Lens Type"
                        active="Contact Lens Type List"
                        items={["Home"]}
                        links={["/dashboard"]}
                    />
                </Col>
                <Col className="text-end d-flex justify-content-end gap-1">
                    {allow("ContactLensType", "add") && (
                    <Link
                        to="/catalogue/contact-lens-type/add"
                        className="btn btn-success text-white me-3"
                    >
                        Add Contact Lens Type
                    </Link>
                    )}
                    <TrashButton show={allow("ContactLensType", "view-trash")} viewing={viewingTrash} onToggle={() => setViewingTrash((value) => !value)} label="Contact lens type trash" backLabel="All types" />
                </Col>
            </Row>
            <Row>
                <Col>
                    <Card>
                        <Card.Body className="data_table">
                            <ContactLensTypeDataTable viewingTrash={viewingTrash} />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
}
