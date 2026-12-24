import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllCategorySelectQuery } from "../../redux/features/CategoryAPIEndPoint";
import { useGetBrandsSelectQuery } from "../../redux/features/BrandAPIEndpoint";
import { useGetSingleFramesQuery } from "../../redux/features/framesAPIEndPoint";
import { useGetAllContactLensTypeQuery } from "../../redux/features/contactLensTypeAPIEndPoint";

const GENDERS = { male: "Male", female: "Female", kid: "Kid", unisex: "Unisex" };
const TYPES = { specs: "Specs", sunglass: "Sunglass" };
const FRAME_TYPES = { rimmed: "Rimmed", "semi-rimmed": "Semi Rimmed", rimless: "Rimless", "any-type": "Any Type" };

const yesNo = (value) => (value === true || value === "true" ? "Yes" : "No");

const toTags = (tags) => {
  if (!tags) return [];
  if (typeof tags === "string") return tags.split(",").map((t) => t.trim()).filter(Boolean);
  return tags.map((t) => (typeof t === "object" && t !== null ? t.slug || t._id || t.name : t)).filter(Boolean);
};

export default function ViewFrameForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading, refetch } = useGetSingleFramesQuery(id);
  const { data: categoryData } = useGetAllCategorySelectQuery();
  const { data: brandData } = useGetBrandsSelectQuery();
  const { data: lensTypeData } = useGetAllContactLensTypeQuery();

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isLoading) return <Loader />;

  const frame = data?.data || {};

  const categoryRef = Array.isArray(frame.category) ? frame.category[0] : frame.category;
  const categoryId = categoryRef?._id ?? categoryRef;
  const category =
    categoryData?.data?.find?.((item) => item._id === categoryId)?.category_name || categoryRef?.category_name;

  const brandId = frame.brand?._id ?? frame.brand;
  const brand = brandData?.data?.find?.((item) => item._id === brandId)?.name || frame.brand?.name;

  const lensTypes = Array.isArray(lensTypeData?.data?.data) ? lensTypeData.data.data : [];
  const tags = toTags(frame.tags)
    .map((tag) => lensTypes.find((item) => (item.slug || item._id) === tag)?.name || tag)
    .join(", ");

  const badges = [];
  if (frame.status !== undefined) {
    const active = frame.status === true || frame.status === "true";
    badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
  }
  if (frame.is_premium) badges.push({ label: "Premium", tone: "accent" });
  if (frame.is_home_tryOn) badges.push({ label: "Home Try On", tone: "accent" });

  return (
    <DetailView
      title={frame.name}
      slug={frame.slug}
      badges={badges}
      editTo={can("Frame", "edit") ? `/catalogue/frames/edit/${id}` : null}
      images={[frame.featured_image, ...(frame.gallery_image || [])]}
      highlight={{ label: "Brand", value: brand }}
      facts={[
        { label: "Category", value: category },
        { label: "Type", value: TYPES[frame.type] || frame.type },
        { label: "Gender", value: GENDERS[frame.gender] || frame.gender },
        { label: "Frame type", value: FRAME_TYPES[frame.frame_type] || frame.frame_type },
        { label: "Lens type tags", value: tags },
      ]}
      groups={[
        {
          title: "Specifications",
          items: [
            { label: "Material", value: frame.material },
            { label: "Rim details", value: frame.rim_details },
            { label: "Warranty", value: frame.warranty },
            { label: "Country of origin", value: frame.country_origin },
            { label: "Home try on", value: yesNo(frame.is_home_tryOn) },
            { label: "Premium product", value: yesNo(frame.is_premium) },
          ],
        },
        {
          title: "SEO details",
          last: true,
          wide: true,
          items: [
            { label: "Meta title", value: frame.meta_title },
            { label: "Meta description", value: frame.meta_description },
            { label: "Meta keywords", value: frame.meta_keywords },
            { label: "OG tags", value: frame.og_tag },
            { label: "Schema markups", value: frame.schema_markup },
          ],
        },
      ]}
      richText={[
        { title: "Short description", html: frame.short_desc },
        { title: "Description", html: frame.description },
      ]}
    />
  );
}
