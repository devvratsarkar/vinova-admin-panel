import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleFilterQuery } from "../../redux/features/FiltersAPIEndPoint";
import { useGetLensColorQuery } from "../../redux/features/lensColorAPIEndPoint";

const TYPES = { specs: "Specs", sunglass: "Sunglass" };

export default function ViewFilterForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetSingleFilterQuery(id);
  const { data: lensColorData } = useGetLensColorQuery();

  if (isLoading) return <Loader />;

  const filter = data?.data || {};
  const colors = Array.isArray(lensColorData?.data) ? lensColorData.data : [];

  /* The API populates lensColor, but plain ids are handled too */
  const lensColor = (filter.lensColor || [])
    .map((ref) => ref?.name || colors.find((item) => item._id === ref)?.name)
    .filter(Boolean)
    .join(", ");

  const values = (filter.filters || []).filter(Boolean);
  const active = filter.status === true || filter.status === "true";

  return (
    <DetailView
      title={filter.name}
      slug={filter.slug}
      badges={[{ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" }]}
      editTo={can("LensType", "edit") ? `/catalogue/lens-type/edit/${id}` : null}
      highlight={{ label: "Price", value: filter.price }}
      facts={[
        { label: "Type", value: TYPES[filter.type] || filter.type },
        { label: "Is free", value: filter.isFree ? "Yes" : "No" },
        { label: "Is photochromic", value: filter.isPhotochromic ? "Yes" : "No" },
        ...(filter.isPhotochromic ? [{ label: "Lens color", value: lensColor }] : []),
      ]}
      sections={[
        {
          title: "Filters",
          content: values.length ? (
            <div className="d-flex flex-wrap gap-2">
              {values.map((value, index) => (
                <span key={`${value}-${index}`} className="dv-badge dv-badge--neutral">
                  {value}
                </span>
              ))}
            </div>
          ) : (
            <span className="dv-empty">—</span>
          ),
        },
      ]}
      richText={[{ title: "Description", html: filter.description }]}
    />
  );
}
