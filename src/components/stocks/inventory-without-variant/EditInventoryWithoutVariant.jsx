import React, { useEffect, useState } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { useFormik } from "formik";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import { EditInventoryWithoutVariantdatasValidation } from "../../../commondata/formvalidations";
import {
  useEditInventoryWithoutVariantMutation,
  useGetAllInventoryWithoutVariantQuery,
  useGetSingleInventoryWithoutVariantQuery,
} from "../../../redux/features/inventory";
import Loader from "../../../layouts/layoutcomponents/loader";
import toast from "react-hot-toast";
import Error from "../../../layouts/layoutcomponents/Error";
import "../../inventory-with-variant/inventory.css";

export default function EditInventoryWithoutVariant() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [discount, setDiscount] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  const [editInventoryWithoutVariant, { isLoading }] =
    useEditInventoryWithoutVariantMutation();
  const { refetch } = useGetAllInventoryWithoutVariantQuery();
  const { data, isError, error, isLoading: loading, isFetching, refetch: refetchSingle, isSuccess } =
    useGetSingleInventoryWithoutVariantQuery(id);

  const singleData = data?.data;

  const initialValues = {
    sku: singleData?.sku || "",
    stock_quantity: singleData?.stock_quantity || "",
    mrp: singleData?.mrp || "",
    selling_price: singleData?.selling_price || "",
    discount_percent: singleData?.discount_percent?.toFixed(2) || "",
    isOutOfStock: singleData?.isOutOfStock || false,
  };

  const {
    values,
    errors,
    handleBlur,
    touched,
    handleChange,
    handleSubmit,
    setFieldValue,
  } = useFormik({
    initialValues,
    validationSchema: EditInventoryWithoutVariantdatasValidation,
    onSubmit: async (values) => {
      try {
        const response = await editInventoryWithoutVariant({
          id,
          formData: values,
        });
        if (
          response?.data?.http_status_code === 201 ||
          response?.data?.http_status_code === 200
        ) {
          toast.success(response.data.message);
          refetch();
          refetchSingle();
          navigate("/stocks/inventory-without-variant");
        }
      } catch (error) {
        console.error(error);
      }
    },
  });

  // 🧮 Calculate Discount %
  const calculateDiscountPercentage = () => {
    const mrp = parseFloat(values.mrp);
    const offerPrice = parseFloat(values.selling_price);
    if (!isNaN(mrp) && !isNaN(offerPrice) && mrp > 0) {
      const difference = mrp - offerPrice;
      const discountPercentage = (difference * 100) / mrp;
      setFieldValue("discount_percent", Number(discountPercentage.toFixed(2)));
    } else {
      setFieldValue("discount_percent", "");
    }
  };

  // 🧮 Calculate Selling Price
  const calculateOfferPrice = () => {
    const mrp = parseFloat(values.mrp);
    const discountPrice = parseFloat(values.discount_percent);
    if (!isNaN(mrp) && !isNaN(discountPrice)) {
      const selling_price = mrp - (mrp * discountPrice) / 100;
      setFieldValue("selling_price", Number(selling_price.toFixed(2)));
    } else {
      setFieldValue("selling_price", "");
    }
  };

  // Set initial form values when API data arrives
  useEffect(() => {
    if (singleData && isSuccess) {
      setIsInitialized(true);
    }
  }, [singleData, isSuccess]);

  // 🔄 Sync selling_price → discount_percent (only after initialized)
  useEffect(() => {
    if (isInitialized && discount) {
      calculateDiscountPercentage();
    }
  }, [values.selling_price]);

  // 🔄 Sync mrp/discount_percent → selling_price (only after initialized)
  useEffect(() => {
    if (isInitialized && !discount) {
      calculateOfferPrice();
    }
  }, [values.mrp, values.discount_percent]);

  // Manual handlers
  const handleOfferPriceChange = (e) => {
    let inputValue = e.target.value;
    const mrp = parseFloat(values.mrp);
    setDiscount(true);
    if (parseFloat(inputValue) > mrp) inputValue = mrp;
    setFieldValue("selling_price", inputValue);
  };

  const handleDiscountChange = (e) => {
    let inputValue = e.target.value;
    setDiscount(false);
    if (parseFloat(inputValue) > 100) inputValue = "100";
    setFieldValue("discount_percent", inputValue);
  };

  useEffect(() => {
    if (singleData) {
      setFieldValue('sku', singleData?.sku || '');
      setFieldValue('stock_quantity', singleData?.stock_quantity || '');
      setFieldValue('mrp', singleData?.mrp || '');
      setFieldValue('selling_price', singleData?.selling_price || '');
      setFieldValue('isOutOfStock', singleData?.isOutOfStock || false);
    }
  }, [singleData, isSuccess]);

  if (isError) return <Error error_mes={error} />;

  return (
    <>
      <PageHeader
        titles="Inventory"
        active={["Edit Inventory"]}
        items={["Home", "Inventory Without Variant List"]}
        links={["/dashboard", "/stocks/inventory-without-variant"]}
      />
      {(isLoading || loading || isFetching) && <Loader />}
      <div className="inv-hero">
        <div>
          <h4>Edit inventory{singleData?.sku && <span className="inv-pill">{singleData.sku}</span>}</h4>
          <small>Changing the selling price updates the discount, and changing the discount updates the selling price.</small>
        </div>
      </div>
      <Form onSubmit={handleSubmit}>
        <div className="inv-card">
          <div className="inv-card-head"><h5>Stock</h5></div>
          <div className="inv-card-body">
            <div className="inv-form-grid">
              <div className="inv-field">
                <label>SKU <span className="required_icon">*</span></label>
                <Form.Control type="text" name="sku" onChange={handleChange} onBlur={handleBlur} value={values.sku} />
                {errors.sku && touched.sku && <p className="inv-error">{errors.sku}</p>}
              </div>
              <div className="inv-field">
                <label>Stock quantity <span className="required_icon">*</span></label>
                <Form.Control type="text" name="stock_quantity" onChange={handleChange} onBlur={handleBlur} value={values.stock_quantity} />
                {errors.stock_quantity && touched.stock_quantity && <p className="inv-error">{errors.stock_quantity}</p>}
              </div>
              <div className="inv-field">
                <label>Availability</label>
                <div className={`inv-switch ${values.isOutOfStock ? "on" : ""}`}>
                  <Form.Check
                    type="switch"
                    id="isOutOfStock"
                    name="isOutOfStock"
                    label={values.isOutOfStock ? "Marked out of stock" : "Available for sale"}
                    onChange={(e) => setFieldValue("isOutOfStock", e.target.checked)}
                    onBlur={handleBlur}
                    checked={values.isOutOfStock}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="inv-card">
          <div className="inv-card-head"><h5>Pricing</h5></div>
          <div className="inv-card-body">
            <div className="inv-form-grid">
              <div className="inv-field">
                <label>MRP ($)</label>
                <Form.Control type="text" name="mrp" onChange={handleChange} onBlur={handleBlur} value={values.mrp} />
                {errors.mrp && touched.mrp && <p className="inv-error">{errors.mrp}</p>}
              </div>
              <div className="inv-field">
                <label>Selling / offer price ($)</label>
                <Form.Control type="text" name="selling_price" onChange={handleOfferPriceChange} onBlur={handleBlur} value={values.selling_price} />
                {errors.selling_price && touched.selling_price && <p className="inv-error">{errors.selling_price}</p>}
                <div className="inv-hint">Cannot be higher than MRP.</div>
              </div>
              <div className="inv-field">
                <label>Discount (%)</label>
                <Form.Control type="text" name="discount_percent" onChange={handleDiscountChange} onBlur={handleBlur} value={values.discount_percent} />
                {errors.discount_percent && touched.discount_percent && <p className="inv-error">{errors.discount_percent}</p>}
                <div className="inv-hint">Maximum 100.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="inv-actions">
          <Button type="button" variant="light" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" variant="primary">Update inventory</Button>
        </div>
      </Form>
    </>
  );
}
