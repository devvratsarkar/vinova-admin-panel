import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleBrandQuery } from "../../redux/features/BrandAPIEndpoint";

export default function ViewBrandForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetSingleBrandQuery(id);

  if (isLoading) return <Loader />;

  const brand = data?.data || {};

  const badges = [];
  if (brand.status !== undefined) {
    const active = brand.status === true || brand.status === "true";
    badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
  }

  return (
    <DetailView
      title={brand.name}
      slug={brand.slug}
      badges={badges}
      editTo={can("Brand", "edit") ? `/edit-brand/${id}` : null}
      images={[brand.featured_image]}
      facts={[{ label: "Type", value: brand.type }]}
      groups={[
        {
          title: "SEO details",
          last: true,
          wide: true,
          items: [
            { label: "Meta title", value: brand.meta_title },
            { label: "Meta description", value: brand.meta_description },
            { label: "Meta keywords", value: brand.meta_keywords },
            { label: "OG tags", value: brand.og_tag },
            { label: "Schema markups", value: brand.schema_markup },
          ],
        },
      ]}
      richText={[
        { title: "Short description", html: brand.short_description },
        { title: "Description", html: brand.description },
      ]}
    />
  );
}
