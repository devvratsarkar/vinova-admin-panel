import React, { useState } from "react";
import { Row, Col, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { MaterialDataTable } from "../../commondata/materialDataTable";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import { allow } from "../../commondata/permissions";
import { TrashButton } from "../common/ListFilters";

export default function Material() {
    const [viewingTrash, setViewingTrash] = useState(false);
    return (
        <>
            <Row className="align-items-center">
                <Col>
                    <PageHeader
                        titles="Material"
                        active="Material List"
                        items={["Home"]}
                        links={["/dashboard"]}
                    />
                </Col>
                <Col className="text-end d-flex justify-content-end gap-1">
                    {allow("Material", "add") && (
                    <Link to="/catalogue/material/add" className="btn btn-success text-white me-3">
                        Add Material
                    </Link>
                    )}
                    <TrashButton show={allow("Material", "view-trash")} viewing={viewingTrash} onToggle={() => setViewingTrash((value) => !value)} label="Material trash" backLabel="All materials" />
                </Col>
            </Row>
            <Row>
                <Col>
                    <Card>
                        <Card.Body className="data_table">
                            <MaterialDataTable viewingTrash={viewingTrash} />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
}
