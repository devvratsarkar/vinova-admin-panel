import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllCategorySelectQuery } from "../../redux/features/CategoryAPIEndPoint";
import { useGetBrandsSelectQuery } from "../../redux/features/BrandAPIEndpoint";
import { useGetSingleContactLensDataQuery } from "../../redux/features/framesAPIEndPoint";
import { useGetAllContactLensTypeQuery } from "../../redux/features/contactLensTypeAPIEndPoint";

const GENDERS = { male: "Male", female: "Female", kid: "Kid", unisex: "Unisex" };
const DURATIONS = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };

const toTags = (tags) => {
  if (!tags) return [];
  if (typeof tags === "string") return tags.split(",").map((t) => t.trim()).filter(Boolean);
  if (!Array.isArray(tags)) return [];
  return tags.map((t) => (typeof t === "object" && t !== null ? t.slug || t._id || t.name : t)).filter(Boolean);
};

export default function ViewContactLensForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetSingleContactLensDataQuery(id);
  const { data: categoryData } = useGetAllCategorySelectQuery();
  const { data: brandData } = useGetBrandsSelectQuery();
  const { data: lensTypeData } = useGetAllContactLensTypeQuery();

  if (isLoading) return <Loader />;

  const lens = data?.data || {};

  const categories = (lens.category || [])
    .map((ref) => categoryData?.data?.find?.((item) => item._id === (ref?._id ?? ref))?.category_name || ref?.category_name)
    .filter(Boolean)
    .join(", ");

  const brandId = lens.brand?._id ?? lens.brand;
  const brand = brandData?.data?.find?.((item) => item._id === brandId)?.name || lens.brand?.name;

  const lensTypes = Array.isArray(lensTypeData?.data?.data) ? lensTypeData.data.data : [];
  const tags = toTags(lens.tags)
    .map((tag) => lensTypes.find((item) => (item.slug || item._id) === tag)?.name || tag)
    .join(", ");

  const lensType =
    lens.contact_lens_type?.name || DURATIONS[lens.contact_lens_type] || lens.contact_lens_type?._id || lens.contact_lens_type;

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
      editTo={can("ContactLens", "edit") ? `/catalogue/contact-lenses/edit/${id}` : null}
      images={[lens.featured_image, ...(lens.gallery_image || [])]}
      highlight={{ label: "Brand", value: brand }}
      facts={[
        { label: "Category", value: categories },
        { label: "Gender", value: GENDERS[lens.gender] || lens.gender },
        { label: "Contact lens type", value: lensType },
        { label: "Lens type tags", value: tags },
      ]}
      groups={[
        {
          title: "Specifications",
          items: [
            { label: "Usage duration", value: lens.usage_duration },
            { label: "Toric lens", value: (lens.toric_lens ?? true) ? "Yes" : "No" },
            { label: "Base curve", value: lens.base_curv },
            { label: "Diameter", value: lens.diameter },
            { label: "Contact water content", value: lens.contact_water_content },
            {
              label: "Lens color",
              value: lens.lens_color ? (
                <span className="d-inline-flex align-items-center gap-2">
                  <span
                    className="d-inline-block border rounded-circle"
                    style={{ width: 16, height: 16, backgroundColor: lens.lens_color }}
                  />
                  {lens.lens_color}
                </span>
              ) : null,
            },
            { label: "Material", value: lens.material },
            { label: "Country of origin", value: lens.country_origin },
          ],
        },
        {
          title: "SEO details",
          last: true,
          wide: true,
          items: [
            { label: "Meta title", value: lens.meta_title },
            { label: "Meta description", value: lens.meta_description },
            { label: "Meta keywords", value: lens.meta_keywords },
            { label: "OG tags", value: lens.og_tag },
            { label: "Schema markups", value: lens.schema_markup },
          ],
        },
      ]}
      richText={[
        { title: "Short description", html: lens.short_desc },
        { title: "Description", html: lens.description },
      ]}
    />
  );
}
