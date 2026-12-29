import React, { useEffect, useState } from "react";
import { Card, Row, Col, Form, Button } from "react-bootstrap";
import { useFormik } from "formik";
import { Link, useNavigate, useParams } from "react-router-dom";
import SunEditor from "suneditor-react";
import slugify from "slugify";
import { makeSlug } from "../../../utils/makeSlug";
import { AddBlogsCategoryValidation } from "../../../commondata/formvalidations";
import Loader from "../../../layouts/layoutcomponents/loader";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import { useEditBlogCategoryMutation } from "../../../redux/features/postApiSecond";
import { useGetAllBlogsCategoryQuery, useGetSingleBlogsCategoryQuery } from "../../../redux/features/getApiSecond";
import SelectWithDragDrop from "../../common/SelectWithDragDrop";
import SeoForm from "../../seo-page/SeoForm";
import toast from "react-hot-toast";
import "../BlogForm.css";


export default function EditBlogCategory() {
    const { id } = useParams()
    const [editBlogCategory, { isLoading }] = useEditBlogCategoryMutation()
    const { data, isLoading: load, refetch: refetchSingle, isSuccess } = useGetSingleBlogsCategoryQuery(id);
    const cate_data = data?.data;

    const { refetch } = useGetAllBlogsCategoryQuery()
    const { data: res } = useGetAllBlogsCategoryQuery()
    const categoryData = res?.data;

    const navigate = useNavigate()
    const initialValues = {
        category_name: "",
        slug: "",
        parent_category: null,
        description: "",
        banner_image: "",
        status: true,
        content: "",
        meta_title: "",
        meta_description: "",
        meta_keywords: "",
        og_tag: "",
        schema_markup: "",
    };
    const { values, errors, handleBlur, touched, handleChange, handleSubmit, setFieldValue, setFieldTouched, } = useFormik({
        initialValues: initialValues,
        validationSchema: AddBlogsCategoryValidation,
        onSubmit: async (values) => {
            const formData = new FormData();
            Object.entries(values).forEach(([key, value]) => {
                if (key === 'banner_image') {
                    formData.append('banner_image', value);
                } else if (key === 'parent_category') {
                    // value?.forEach(cate => {
                    //     formData.append('parent_category', cate.value);
                    // })
                    // Ensure value is an array, then append each category value
                    const categories = Array.isArray(value) ? value : value ? [value] : [];
                    categories.forEach(cate => {
                        if (cate?.value) {
                            formData.append('parent_category', cate.value);
                        }
                    });
                } else {
                    formData.append(key, value);
                }
            });

            try {
                const response = await editBlogCategory({ cateId: id, cateData: formData });
                if ([200, 201].includes(response?.data?.http_status_code)) {
                    refetch()
                    refetchSingle()
                    navigate(`/all-blog-categories`)
                }
            } catch (error) {
                console.error(error);
            }
        },
    });

    const options = Array.isArray(categoryData?.GetBlogCategory)
        ? categoryData.GetBlogCategory.map((category) => ({
            value: category?._id,
            label: category?.name || category?.category_name,
        }))
        : Array.isArray(categoryData)
            ? categoryData.map((category) => ({
                value: category?._id,
                label: category?.name || category?.category_name,
            }))
            : [];


    const generateSlug = (values) => {
        const slug = makeSlug(values, undefined, { lower: true });
        setFieldValue("slug", slug);
    };
    const handleCategorySlug = (event) => {
        handleChange(event);
        generateSlug(event.target.value);
    };

    useEffect(() => {
        if (isSuccess && cate_data) {
            setFieldValue("category_name", cate_data?.name || cate_data?.category_name || "");
            setFieldValue("slug", cate_data?.slug || "");
            // setFieldValue("parent_category", cate_data?.parent_category?.id || "");
            // setFieldValue('parent_category', cate_data && cate_data?.parent_category?.map(item => ({
            //     value: item?._id,
            //     label: item?.category_name,
            // })));
            setFieldValue(
                'parent_category',
                cate_data?.parent_category
                    ? Array.isArray(cate_data.parent_category)
                        ? cate_data.parent_category.map(item => ({
                            value: item?._id,
                            label: item?.name || item?.category_name,
                        }))
                        :
                        {
                            value: cate_data.parent_category?._id,
                            label: cate_data.parent_category?.name || cate_data.parent_category?.category_name,
                        }
                    : []
            );
            setFieldValue("banner_image", cate_data?.banner_image || "");
            setFieldValue("description", cate_data?.description || "");
        }
    }, [isSuccess, cate_data])

    const bannerSrc = values.banner_image instanceof File ? URL.createObjectURL(values.banner_image) : values.banner_image;
    const err = (name) => (errors[name] && touched[name] ? <p className="bf-form-error">{errors[name]}</p> : null);

    return (
        <>
            <Row className="align-items-center">
                <Col className="text-start">
                    <PageHeader titles="Blog Categories" active={["Edit Blog Category"]} items={["Home", "Blog Categories List"]} links={["/dashboard", "/all-blog-categories"]} />
                </Col>
            </Row>
            {(isLoading || load) && <Loader />}
            <Form onSubmit={handleSubmit} className="add_category_form">
                <div className="bf-hero">
                    <div>
                        <h4>Edit blog category</h4>
                        <small>{values.category_name}</small>
                    </div>
                    <Link to="/all-blog-categories" className="btn btn-light">View all categories</Link>
                </div>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>Basic details</h5></div>
                    <div className="bf-card-body">
                        <div className="bf-grid">
                            <Form.Group>
                                <Form.Label>Name <span className="required_icon">*</span></Form.Label>
                                <Form.Control title="text" name="category_name" onChange={handleCategorySlug} onBlur={handleBlur} value={values.category_name} />
                                {err("category_name")}
                            </Form.Group>
                            <Form.Group>
                                <Form.Label>Slug <span className="required_icon">*</span></Form.Label>
                                <Form.Control title="text" name="slug" onChange={handleChange} onBlur={handleBlur} value={values.slug} />
                                {err("slug")}
                            </Form.Group>
                            <Form.Group>
                                <Form.Label>Parent category</Form.Label>
                                <SelectWithDragDrop
                                    options={options}
                                    name="parent_category"
                                    value={values.parent_category}
                                    onChange={(selectedOptions) => setFieldValue("parent_category", selectedOptions)}
                                    onBlur={handleBlur}
                                    isMulti
                                    className="select_box rounded-4"
                                    isSearchable
                                    closeMenuOnSelect={false}
                                />
                                {err("parent_category")}
                            </Form.Group>
                            <Form.Group>
                                <Form.Label>Status <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="status" onChange={handleChange} onBlur={handleBlur} value={values.status}>
                                    <option value={true}>Active</option>
                                    <option value={false}>Inactive</option>
                                </Form.Select>
                                {err("status")}
                            </Form.Group>
                        </div>
                    </div>
                </section>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>Banner image <span className="required_icon">*</span></h5><small>JPG, JPEG, PNG or WEBP</small></div>
                    <div className="bf-card-body">
                        <div className="bf-banner">
                            <div className="bf-banner-preview">
                                {bannerSrc ? (
                                    <>
                                        <img src={bannerSrc} alt="Banner Preview" />
                                        <button type="button" className="bf-banner-x" aria-label="Remove image" onClick={() => setFieldValue("banner_image", null)}>✕</button>
                                    </>
                                ) : "No image"}
                            </div>
                            <div className="bf-banner-input">
                                <Form.Control
                                    type="file"
                                    name="banner_image"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file && /\.(jpg|jpeg|png|webp)$/i.test(file.name)) {
                                            setFieldValue("banner_image", file);
                                        } else {
                                            toast.error("Invalid file type. Only JPG, JPEG, PNG, and WEBP files are allowed.");
                                            e.target.value = null;
                                        }
                                    }}
                                    onBlur={handleBlur}
                                />
                                {err("banner_image")}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>Description</h5></div>
                    <div className="bf-card-body">
                        <SunEditor onChange={(content) => setFieldValue("description", content)} onBlur={() => setFieldTouched("description", true)} name="description" setContents={values.description} />
                    </div>
                </section>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>SEO</h5></div>
                    <div className="bf-card-body">
                        <SeoForm
                            handleChange={handleChange}
                            values={values}
                            errors={errors}
                            handleBlur={handleBlur}
                            touched={touched}
                            readOnlyStatus={false}
                            setFieldValue={setFieldValue}
                        />
                    </div>
                </section>

                <div className="bf-actions">
                    <Button type="button" variant="light" onClick={() => navigate("/all-blog-categories")}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={isLoading || load}>Save category</Button>
                </div>
            </Form>
        </>
    );
}
