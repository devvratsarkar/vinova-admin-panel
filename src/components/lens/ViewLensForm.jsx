import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllSelectFiltersQuery } from "../../redux/features/FiltersAPIEndPoint";
import { useGetAllCategorySelectQuery } from "../../redux/features/CategoryAPIEndPoint";
import { useGetBrandsSelectQuery } from "../../redux/features/BrandAPIEndpoint";
import { useGetAllSelectFramesQuery } from "../../redux/features/framesAPIEndPoint";
import { useGetSingleLensQuery } from "../../redux/features/LensAPIEndPoint";

const TYPES = { specs: "Specs", sunglass: "Sunglass" };

const list = (response) => (Array.isArray(response?.data) ? response.data : []);

export default function ViewLensForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetSingleLensQuery(id);
  const { data: filterData } = useGetAllSelectFiltersQuery();
  const { data: categoryData } = useGetAllCategorySelectQuery();
  const { data: brandData } = useGetBrandsSelectQuery();
  const { data: frameData } = useGetAllSelectFramesQuery();

  if (isLoading) return <Loader />;

  const lens = data?.data || {};

  const brandId = lens.brand?._id ?? lens.brand;
  const brand = list(brandData).find((item) => item._id === brandId)?.name || lens.brand?.name;

  const filters = (lens.filters || [])
    .map((ref) => list(filterData).find((item) => item._id === (ref?._id ?? ref))?.name || ref?.name)
    .filter(Boolean)
    .join(", ");

  const feeOptions = [
    ...list(categoryData).map((item) => ({ id: item._id, type: "Category", name: item.category_name })),
    ...list(brandData).map((item) => ({ id: item._id, type: "Brand", name: item.name })),
    ...list(frameData).map((item) => ({ id: item._id, type: "Frame", name: item.name })),
  ];
  const noExtraFee = feeOptions.filter((option) =>
    (lens.noExtraFee || []).some((item) => item.id === option.id && item.type === option.type)
  );

  const badges = [];
  if (lens.status !== undefined) {
    const active = lens.status === true || lens.status === "true";
    badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
  }

  return (
    <DetailView
      title={lens.name}
      slug={lens.slug}
      badges={badges}
      editTo={can("Lens", "edit") ? `/catalogue/lens/edit/${id}` : null}
      images={[lens.image]}
      highlight={{ label: "Price", value: lens.price }}
      facts={[
        { label: "Type", value: TYPES[lens.type] || lens.type },
        { label: "Brand", value: brand },
        { label: "Warranty", value: lens.warranty },
        { label: "Filters", value: filters },
        { label: "Is free for all", value: lens.isFreeForAll ? "Yes" : "No" },
      ]}
      sections={
        lens.isFreeForAll
          ? []
          : [
              {
                title: "No extra fee",
                content: noExtraFee.length ? (
                  <div className="d-flex flex-wrap gap-2">
                    {noExtraFee.map((option) => (
                      <span key={`${option.type}-${option.id}`} className="dv-badge dv-badge--neutral">
                        {option.name} · {option.type}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="dv-empty">—</span>
                ),
              },
            ]
      }
      richText={[{ title: "Description", html: lens.description }]}
    />
  );
}
