import { Row, Col } from "react-bootstrap";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import useLangTabs from "../../hooks/useLangTabs";
import ViewFilterForm from "./ViewFilterForm";

export default function ViewFilter() {
    const { activeTab } = useLangTabs();

    return (
        <>
            <Row>
                <Col>
                    <PageHeader titles={`Coating (${activeTab?.toUpperCase()})`} active="View Coating" items={["Home", "Coating List"]} links={["/dashboard", "/catalogue/lens-type"]} />
                </Col>
            </Row>

            <ViewFilterForm lang={activeTab} />
        </>
    );
}