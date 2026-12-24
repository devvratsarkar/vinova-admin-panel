import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllCategorySelectQuery } from "../../redux/features/CategoryAPIEndPoint";
import { useGetBrandsSelectQuery } from "../../redux/features/BrandAPIEndpoint";
import { useGetAccessoriesDataQuery } from "../../redux/features/framesAPIEndPoint";

export default function ViewAccessoriesForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetAccessoriesDataQuery(id);
  const { data: categoryData } = useGetAllCategorySelectQuery();
  const { data: brandData } = useGetBrandsSelectQuery();

  if (isLoading) return <Loader />;

  const item = data?.data || {};

  const categories = (item.category || [])
    .map((ref) => categoryData?.data?.find?.((c) => c._id === (ref?._id ?? ref))?.category_name || ref?.category_name)
    .filter(Boolean)
    .join(", ");

  const brandId = item.brand?._id ?? item.brand;
  const brand = brandData?.data?.find?.((b) => b._id === brandId)?.name || item.brand?.name;

  const badges = [];
  if (item.status !== undefined) {
    const active = item.status === true || item.status === "true";
    badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
  }

  return (
    <DetailView
      title={item.name}
      slug={item.slug}
      badges={badges}
      editTo={can("Accessories", "edit") ? `/catalogue/accessories/edit/${id}` : null}
      images={[item.featured_image, ...(Array.isArray(item.gallery_image) ? item.gallery_image : [])]}
      highlight={{ label: "Brand", value: brand }}
      facts={[
        { label: "Category", value: categories },
        { label: "Material", value: item.material },
        { label: "Box content", value: item.box_content },
        { label: "Country of origin", value: item.country_origin },
      ]}
      groups={[
        {
          title: "SEO details",
          last: true,
          wide: true,
          items: [
            { label: "Meta title", value: item.meta_title },
            { label: "Meta description", value: item.meta_description },
            { label: "Meta keywords", value: item.meta_keywords },
            { label: "OG tags", value: item.og_tag },
            { label: "Schema markups", value: item.schema_markup },
          ],
        },
      ]}
      richText={[
        { title: "Short description", html: item.short_desc },
        { title: "Description", html: item.description },
      ]}
    />
  );
}
