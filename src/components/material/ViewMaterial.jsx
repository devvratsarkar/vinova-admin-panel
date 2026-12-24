import React from "react";
import { Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import ViewMaterialForm from "./ViewMaterialForm";

export default function ViewMaterial() {
    return (
        <>
            <Row className="align-items-center">
                <Col>
                    <PageHeader
                        titles="Material"
                        active="View Material"
                        items={["Home", "Material List"]}
                        links={["/dashboard", "/catalogue/material"]}
                    />
                </Col>
                <Col className="text-end">
                    <Link to="/catalogue/material" className="btn btn-success text-white me-2">
                        Back to List
                    </Link>
                </Col>
            </Row>
            <ViewMaterialForm />
        </>
    );
}
