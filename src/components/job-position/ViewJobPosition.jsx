import React from "react";
import { Row, Col } from "react-bootstrap";
import { useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import DetailView from "../common/DetailView";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleJobOpeningQuery } from "../../redux/features/jobOpeningAPIEndPoint";

export default function ViewJobPosition() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data, isLoading } = useGetSingleJobOpeningQuery(id);
    const job = data?.data || {};

    const badges = [];
    if (job.status !== undefined) {
        const active = job.status === true || job.status === "true";
        badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
    }

    return (
        <>
            <Row className="align-items-center">
                <Col className="text-start">
                    <PageHeader titles="CMS" active="View Job Position" items={["Home", "Job Positions List"]} links={["/dashboard", "/cms/job-positions"]} />
                </Col>
            </Row>

            {isLoading ? (
                <Loader />
            ) : (
                <DetailView
                    title={job.position}
                    slug={job.slug}
                    badges={badges}
                    editTo={can("JobOpening", "edit") ? `/cms/edit-job-positions/${id}` : null}
                    images={[job.banner]}
                    highlight={{ label: "Position", value: job.position }}
                    facts={[
                        { label: "Work type", value: job.work_type },
                        { label: "Category", value: job.category },
                        { label: "Experience", value: job.experience },
                        { label: "Location", value: job.location },
                    ]}
                    richText={[
                        { title: "Description", html: job.description },
                        { title: "Requirement", html: job.requirement },
                    ]}
                />
            )}
        </>
    );
}
