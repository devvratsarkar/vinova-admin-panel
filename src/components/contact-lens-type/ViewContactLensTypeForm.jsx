import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleContactLensTypeQuery } from "../../redux/features/contactLensTypeAPIEndPoint";

export default function ViewContactLensTypeForm() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data, isLoading, refetch } = useGetSingleContactLensTypeQuery(id);

    useEffect(() => {
        refetch();
    }, [id, refetch]);

    if (isLoading) return <Loader />;

    const type = data?.data || {};

    return (
        <DetailView
            title={type.name}
            slug={type.slug}
            badges={data?.data ? [{ label: type.status ? "Active" : "Inactive", tone: type.status ? "success" : "neutral" }] : []}
            editTo={can("ContactLensType", "edit") ? `/catalogue/contact-lens-type/edit/${id}` : null}
            groups={[
                {
                    title: "Details",
                    wide: true,
                    items: [{ label: "Description", value: type.description }],
                },
            ]}
        />
    );
}
