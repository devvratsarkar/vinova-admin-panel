import { Row, Col } from "react-bootstrap";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import useLangTabs from "../../hooks/useLangTabs";
import ViewLensForm from "./ViewLensForm";

export default function ViewLens() {
    const { activeTab } = useLangTabs();

    return (
        <>
            <Row>
                <Col>
                    <PageHeader titles={`Lens quality category (${activeTab?.toUpperCase()})`} active="View Lens quality category" items={["Home", "Lens quality category List"]} links={["/dashboard", "/catalogue/lenses"]} />
                </Col>
            </Row>

            <ViewLensForm lang={activeTab} />
        </>
    );
}