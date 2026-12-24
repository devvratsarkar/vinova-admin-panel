import React from "react";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import DetailView from "../../common/DetailView";
import Loader from "../../../layouts/layoutcomponents/loader";
import Error from "../../../layouts/layoutcomponents/Error";
import { usePermissions } from "../../../commondata/usePermissions";
import { openModal } from "../../../redux/slices/allModalSlice";
import { useGetAllCategorySelectQuery, useGetSingleCategoryQuery } from "../../../redux/features/CategoryAPIEndPoint";

const AUDIENCE_IMAGES = [
  { type: "Men", key: "featured_image", label: "Featured image (Men)" },
  { type: "Women", key: "featured_image_women", label: "Featured image (Women)" },
  { type: "Kid", key: "featured_image_kid", label: "Featured image (Kid)" },
];

export default function ViewCategoryFrom() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { can } = usePermissions();
  const { data, isError, error, isLoading, isFetching } = useGetSingleCategoryQuery(id, { skip: !id });
  const { data: selectData } = useGetAllCategorySelectQuery();

  if (isLoading || isFetching) return <Loader />;
  if (isError) return <Error error_mes={error} />;

  const category = data?.data || {};
  const types = Array.isArray(category.type) ? category.type : [];
  const parentId = category.parent_category?._id;
  const parent =
    selectData?.data?.find?.((item) => item._id === parentId)?.category_name || category.parent_category?.category_name;

  const active = (category.status ?? true) === true || category.status === "true";

  const images = [
    ...AUDIENCE_IMAGES.filter((item) => types.includes(item.type)),
    { key: "banner_one", label: "Banner one" },
    { key: "banner_two", label: "Banner two" },
    ...(category.is_mega_menu ? [{ key: "mega_menu_image", label: "Mega menu image" }] : []),
    ...(category.is_sales_banner ? [{ key: "sales_banner_image", label: "Sales banner image" }] : []),
  ];

  return (
    <DetailView
      title={category.category_name}
      slug={category.slug}
      badges={[{ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" }]}
      editTo={can("Category", "edit") ? `/catalogue/edit-category/${id}` : null}
      facts={[
        { label: "Type", value: types.join(", ") },
        { label: "Parent category", value: parent },
        { label: "Product type", value: category.product_type || "Frame" },
        { label: "Mega menu", value: category.is_mega_menu ? "Yes" : "No" },
        { label: "Footer menu", value: category.is_footer_menu ? "Yes" : "No" },
        { label: "Sales banner", value: category.is_sales_banner ? "Yes" : "No" },
      ]}
      sections={[
        {
          title: "Images",
          content: (
            <div className="dv-grid">
              {images.map(({ key, label }) => (
                <div key={key}>
                  <div className="text-muted mb-2">{label}</div>
                  {category[key] ? (
                    <button
                      type="button"
                      className="btn p-1 border w-100"
                      onClick={() => dispatch(openModal({ componentName: "ImagePreview", data: category[key] }))}
                      aria-label={`Enlarge ${label}`}
                    >
                      <img src={category[key]} alt={label} style={{ width: "100%", height: 140, objectFit: "contain" }} />
                    </button>
                  ) : (
                    <span className="dv-empty">No image uploaded</span>
                  )}
                </div>
              ))}
            </div>
          ),
        },
      ]}
      groups={[
        {
          title: "SEO details",
          last: true,
          wide: true,
          items: [
            { label: "Meta title", value: category.meta_title },
            { label: "Meta description", value: category.meta_description },
            { label: "Meta keywords", value: category.meta_keywords },
            { label: "OG tags", value: category.og_tag },
            { label: "Schema markups", value: category.schema_markup },
          ],
        },
      ]}
      richText={[{ title: "Category description", html: category.description }]}
    />
  );
}
