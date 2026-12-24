import React from "react";
import { Row, Col } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import Loader from "../../../layouts/layoutcomponents/loader";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import DetailView from "../../common/DetailView";
import { usePermissions } from "../../../commondata/usePermissions";
import { useGetAllBlogsCategoryQuery, useGetSingleBlogsCategoryQuery } from "../../../redux/features/getApiSecond";

export default function ViewBlogCategory() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data, isLoading } = useGetSingleBlogsCategoryQuery(id);
    const { data: res } = useGetAllBlogsCategoryQuery();
    const category = data?.data || {};
    const categoryList = Array.isArray(res?.data) ? res.data : [];

    const parents = [].concat(category.parent_category || [])
        .map((parent) =>
            parent?.category_name || categoryList.find((item) => item?._id === (parent?._id || parent))?.category_name
        )
        .filter(Boolean)
        .join(", ");

    const badges = [];
    if (data?.data) {
        const active = category.status !== false && category.status !== "false";
        badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
    }

    return (
        <>
            <Row className="align-items-center">
                <Col className="text-start">
                    <PageHeader titles="Blog Categories" active={["View Blog Category"]} items={["Home", "Blog Categories List"]} links={["/dashboard", `/all-blog-categories`]} />
                </Col>
                <Col className="text-end">
                    <Link to={`/all-blog-categories`} className="btn btn-success text-white me-3" >View All Categories</Link>
                </Col>
            </Row>

            {isLoading ? (
                <Loader />
            ) : (
                <DetailView
                    title={category.category_name}
                    slug={category.slug}
                    badges={badges}
                    editTo={can("BlogCategory", "edit") ? `/all-blog-category/edit-blog-category/${id}` : null}
                    images={[category.banner_image]}
                    facts={[{ label: "Parent category", value: parents }]}
                    groups={[
                        {
                            title: "SEO details",
                            last: true,
                            wide: true,
                            items: [
                                { label: "Meta title", value: category.meta_title },
                                { label: "Meta description", value: category.meta_description },
                                { label: "Meta keywords", value: category.meta_keywords },
                                { label: "OG tags", value: category.og_tag },
                                { label: "Schema markups", value: category.schema_markup },
                            ],
                        },
                    ]}
                    richText={[{ title: "Description", html: category.description }]}
                />
            )}
        </>
    );
}
