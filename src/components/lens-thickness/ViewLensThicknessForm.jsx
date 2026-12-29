import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import { readList } from "../common/ListFilters";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllFiltersQuery } from "../../redux/features/FiltersAPIEndPoint";
import { useGetSingleLensThicknessQuery } from "../../redux/features/lensThicknessAPIEndPoint";

const TYPES = { specs: "Specs", sunglass: "Sunglass" };

const getId = (value) => {
    if (!value) return null;
    if (typeof value === "string") return value;
    if (typeof value === "object" && value._id) return value._id;
    return String(value);
};

export default function ViewLensThicknessForm() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data: singleData, isLoading } = useGetSingleLensThicknessQuery(id);
    const { data: filtersResponse } = useGetAllFiltersQuery();

    if (isLoading) return <Loader />;

    const lensData = singleData?.data || {};

    const rawLens = lensData.lens;
    const selectedLens = Array.isArray(rawLens) ? rawLens : rawLens ? [rawLens] : [];
    const savedLensPrices = Array.isArray(lensData.lensPrices) ? lensData.lensPrices : [];
    const lensNames = selectedLens.map((item) => item?.name).filter(Boolean).join(", ");
    const lensPriceRows = selectedLens.map((item) => {
        const saved = savedLensPrices.find((priceItem) => getId(priceItem?.lens) === getId(item));
        return {
            id: getId(item),
            name: item?.name || "",
            price: saved?.price ?? lensData.price ?? "",
        };
    });

    const filterList = readList(filtersResponse).rows;
    const coating = filterList
        .filter((item) => item?.status == true && !item?.deletedAt)
        .filter((item) => (lensData.lensFilters || []).map(getId).map(String).includes(String(item._id)))
        .map((item) => item.name)
        .join(", ");

    const type = (Array.isArray(lensData.type) ? lensData.type : [lensData.type])
        .filter(Boolean)
        .map((value) => TYPES[value] || value)
        .join(", ");

    const filters = (Array.isArray(lensData.filters) ? lensData.filters : []).filter(Boolean);

    const badges = [];
    if (typeof lensData.status === "boolean") {
        badges.push({ label: lensData.status ? "Active" : "Inactive", tone: lensData.status ? "success" : "neutral" });
    }
    if (lensData.isFree) badges.push({ label: "Free", tone: "accent" });

    return (
        <DetailView
            title={lensData.name}
            slug={lensData.slug}
            badges={badges}
            editTo={can("LensSize", "edit") ? `/catalogue/lens-thickness/edit/${id}` : null}
            facts={[
                { label: "Type", value: type },
                { label: "Lens quality category", value: lensNames },
                { label: "Is free", value: lensData.isFree ? "Yes" : "No" },
                { label: "Coating", value: coating },
                { label: "Filters", value: filters.join(", ") },
            ]}
            sections={[
                {
                    title: "Price by lens quality category",
                    content: lensPriceRows.length ? (
                        <div className="dv-table-wrap">
                            <table className="table table-bordered mb-0">
                                <thead>
                                    <tr>
                                        <th>Lens quality category</th>
                                        <th>Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lensPriceRows.map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.name}</td>
                                            <td>{item.price === "" ? "—" : item.price}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <span className="dv-empty">Not added</span>
                    ),
                },
            ]}
            richText={[{ title: "Description", html: lensData.description }]}
        />
    );
}
