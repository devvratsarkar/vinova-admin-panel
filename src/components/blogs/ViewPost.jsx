import React from "react";
import { Row, Col } from "react-bootstrap";
import { useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import DetailView from "../common/DetailView";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllBlogsCategoryQuery, useGetSingleBlogsQuery } from "../../redux/features/getApiSecond";

export default function ViewPost() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data, isLoading } = useGetSingleBlogsQuery(id);
    const { data: categoryRes } = useGetAllBlogsCategoryQuery();
    const post = data?.data || {};

    const categoryList = Array.isArray(categoryRes?.data?.GetBlogCategory)
        ? categoryRes.data.GetBlogCategory
        : Array.isArray(categoryRes?.data)
            ? categoryRes.data
            : [];

    const categories = (post.category || [])
        .map((cat) => {
            const match = categoryList.find((item) => item?._id === (cat?._id || cat));
            return cat?.name || cat?.category_name || match?.name || match?.category_name || cat?._id || cat;
        })
        .join(", ");

    const tags = (post.tags || []).map((tag) => tag?.name || tag).join(", ");

    const badges = [];
    if (data?.data) {
        const active = (post.status?.toString() || "true") === "true";
        badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
    }

    return (
        <>
            <Row className="align-items-center">
                <Col className="text-start">
                    <PageHeader titles="Blogs" active="View Blog" items={["Home", "Blog List",]} links={["/dashboard", `/all-posts`]} />
                </Col>
            </Row>

            {isLoading ? (
                <Loader />
            ) : (
                <DetailView
                    title={post.title}
                    slug={post.slug}
                    badges={badges}
                    editTo={can("BlogPost", "edit") ? `/all-posts/edit-post/${id}` : null}
                    images={[post.banner_image]}
                    facts={[
                        { label: "Category", value: categories },
                        { label: "Tags", value: tags },
                        { label: "Excerpt", value: post.excerpt },
                    ]}
                    groups={[
                        {
                            title: "SEO details",
                            last: true,
                            wide: true,
                            items: [
                                { label: "Meta title", value: post.meta_title },
                                { label: "Meta description", value: post.meta_description },
                                { label: "Meta keywords", value: post.meta_keywords },
                                { label: "OG tags", value: post.og_tag },
                                { label: "Schema markups", value: post.schema_markup },
                            ],
                        },
                    ]}
                    richText={[{ title: "Content", html: post.content }]}
                />
            )}
        </>
    );
}
