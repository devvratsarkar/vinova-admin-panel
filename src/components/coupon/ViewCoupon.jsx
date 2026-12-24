import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import DetailView from "../common/DetailView";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetSingleCouponQuery } from "../../redux/features/couponAPIEndPoint";
import { useGetAllCategorySelectQuery } from "../../redux/features/CategoryAPIEndPoint";

const COUPON_TYPES = { fixed: "Fixed", percentage: "Percentage" };

/* Shown in UTC, the same clock time the edit form loads into its date field. */
const formatExpiry = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
};

export default function ViewCoupon() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading, refetch } = useGetSingleCouponQuery(id);
  const { data: categoriesData, isLoading: categoriesLoading } = useGetAllCategorySelectQuery();

  useEffect(() => {
    refetch();
  }, [refetch]);

  const coupon = data?.data || {};

  const categories = (coupon.category || [])
    .map((ref) => {
      const categoryId = ref?._id ?? ref;
      return categoriesData?.data?.find?.((item) => item._id === categoryId)?.category_name || ref?.category_name;
    })
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <PageHeader titles="Coupon" active="View Coupon" items={["Home", "Coupon List"]} links={["/dashboard", "/coupons"]} />
      {isLoading || categoriesLoading ? (
        <Loader />
      ) : (
        <DetailView
          title={coupon.coupon_code}
          badges={data?.data ? [{ label: coupon.status ? "Active" : "Inactive", tone: coupon.status ? "success" : "neutral" }] : []}
          editTo={can("Coupon", "edit") ? `/edit-coupon/${id}` : null}
          highlight={{ label: "Value($)", value: coupon.value }}
          facts={[
            { label: "Coupon type", value: COUPON_TYPES[coupon.coupon_type] || coupon.coupon_type },
            { label: "Category", value: categories },
            { label: "No. of coupons", value: coupon.no_coupon },
            { label: "Expiry date", value: formatExpiry(coupon.expiry_date) },
            { label: "Minimum cart value($)", value: coupon.minimum_cart_value },
          ]}
          groups={[
            {
              title: "Details",
              wide: true,
              items: [{ label: "Description", value: coupon.description }],
            },
          ]}
        />
      )}
    </>
  );
}
