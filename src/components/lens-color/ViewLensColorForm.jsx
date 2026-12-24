import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleLensColorQuery } from "../../redux/features/lensColorAPIEndPoint";

export default function ViewLensColorForm() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data, isLoading, refetch } = useGetSingleLensColorQuery(id);

    useEffect(() => {
        refetch();
    }, [refetch]);

    if (isLoading) return <Loader />;

    const color = data?.data || {};

    const badges = [];
    if (color.status !== undefined) {
        const active = color.status === true || color.status === "true";
        badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
    }

    return (
        <DetailView
            title={color.name}
            badges={badges}
            editTo={can("LensColor", "edit") ? `/catalogue/lens-color/edit/${id}` : null}
            facts={[
                {
                    label: "Color code",
                    value: color.code ? (
                        <span className="d-inline-flex align-items-center gap-2">
                            <span
                                aria-hidden="true"
                                style={{ width: 18, height: 18, borderRadius: 4, border: "1px solid #d3d6e3", background: color.code }}
                            />
                            {color.code}
                        </span>
                    ) : "",
                },
                { label: "Price", value: color.price },
            ]}
            richText={[{ title: "Description", html: color.desc }]}
        />
    );
}
