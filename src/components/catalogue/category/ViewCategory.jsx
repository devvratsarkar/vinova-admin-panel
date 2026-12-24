import { Row, Col } from "react-bootstrap";
import useLangTabs from "../../../hooks/useLangTabs";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import ViewCategoryFrom from "./ViewCategoryFrom";

export default function ViewCategory() {
  const { activeTab } = useLangTabs();

  return (
    <>
      <PageHeader titles="View Category" active={`View Category (${activeTab?.toUpperCase()})`} items={["Home", "Category List"]} links={["/dashboard", "/catalogue/category/"]} />

      <ViewCategoryFrom lang={activeTab} />
    </>
  );
}