import React, { useCallback, useEffect, useRef } from "react";
import "react-multiple-select-dropdown-lite/dist/index.css";
import { Button, Form, Row, Col, Card } from "react-bootstrap";
import { useFormik } from "formik";
import { AddBlogsValidation } from "../../commondata/formvalidations";
import SunEditor from "suneditor-react";
import { options_for_sunEditor } from "../../commondata/suneditorOptions";
import slugify from "slugify";
import { makeSlug } from "../../utils/makeSlug";
import "rsuite/TagInput/styles/index.css";
import SeoForm from "../seo-page/SeoForm"
import toast from "react-hot-toast";
import Loader from "../../layouts/layoutcomponents/loader";
import SelectWithDragDrop from "../common/SelectWithDragDrop";
import { useNavigate, useParams } from "react-router-dom";
import { useAddNewBlogMutation, useEditBlogMutation } from "../../redux/features/postApiSecond";
import { useGetAllBlogsCategoryQuery, useGetAllBlogsQuery, useGetAllBlogsTagsQuery, useGetSingleBlogsQuery } from "../../redux/features/getApiSecond";
import usePreventRefresh from "../../hooks/preventRefresh";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import "./BlogForm.css";


export default function EditPost() {
    const savedRef = useRef(false); // set after a successful save: no "unsaved changes" warning any more
    const isUnsaved = useCallback(() => !savedRef.current, []);
    usePreventRefresh(isUnsaved);
    const { id } = useParams()
    const [editBlog, { isLoading }] = useEditBlogMutation()
    // const [previewLink] = useGetPreviewLinkMutation()
    const { data, isLoading: load, refetch: refetchSingle, isSuccess } = useGetSingleBlogsQuery(id);
    const post_data = data?.data;
    const { refetch } = useGetAllBlogsQuery()
    const { data: tag_res } = useGetAllBlogsTagsQuery()
    const tagData = tag_res?.data;
    const { data: res } = useGetAllBlogsCategoryQuery()
    const categoryData = res?.data;
    const navigate = useNavigate()
    const initialValues = {
        title: "",
        banner_image: "",
        status: true,
        slug: "",
        tags: [],
        excerpt: "",
        category: null,
        content: "",
        meta_title: "",
        meta_description: "",
        meta_keywords: "",
        og_tag: "",
        schema_markup: "",
    };
    const { values, errors, handleBlur, touched, handleChange, handleSubmit, resetForm, setFieldValue, setFieldTouched, validateForm } = useFormik({
        initialValues: initialValues,
        validationSchema: AddBlogsValidation,
        onSubmit: async (values) => {
            const formData = new FormData();
            Object.entries(values).forEach(([key, value]) => {
                if (key === 'tags') {
                    formData.append('tags', Array.isArray(value) ? value.map(tag => tag.label).join(',') : '');
                } else if (key === 'category') {
                    value?.forEach(cate => {
                        formData.append('category', cate.value);
                    })
                }
                else {
                    formData.append(key, value);
                }
            });
            try {
                const response = await editBlog({ blogId: id, blogData: formData });
                if ([200, 201].includes(response?.data?.http_status_code)) {
                    // toast.success(response.data.message)
                    refetch()
                    refetchSingle()
                    savedRef.current = true;
                    navigate(`/all-posts`)
                }
            } catch (error) {
                console.error(error);
            }
        },
    });


    const handleScrollToError = async () => {
        const formErrors = await validateForm();
        const errorFields = Object.keys(formErrors);

        if (errorFields.length > 0) {
            const errorElement = document.getElementsByName(errorFields[0])[0];
            if (errorElement) {
                errorElement.scrollIntoView({ behavior: 'smooth' });
                errorElement.focus();
            }
        }
    };
    const generateSlug = (values) => {
        const slug = makeSlug(values, undefined, { lower: true });
        setFieldValue("slug", slug);
    };

    const handleBlogSlug = (event) => {
        handleChange(event);
        generateSlug(event.target.value);
    };


    const tagOptions = Array.isArray(tagData) && tagData ? tagData.map(tag => ({
        value: tag?._id || tag?.id || tag?.name,
        label: tag?.name,
    })) : [];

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


    useEffect(() => {
        if (isSuccess && post_data) {
            setFieldValue("title", post_data?.title || "");
            setFieldValue("slug", post_data?.slug || "");
            setFieldValue("banner_image", post_data?.banner_image || "");
            setFieldValue("status", post_data?.status?.toString() || "true");
            setFieldValue("excerpt", post_data?.excerpt || "");
            setFieldValue("content", post_data?.content || "");

            setFieldValue('tags', post_data && post_data?.tags?.map(tag => ({
                value: tag,
                label: tag,
            })));

            const prefilledCategories = post_data?.category?.map(cat => ({
                value: cat?._id || cat,
                label: cat?.name || cat?.category_name || cat,
            })) || [];
            setFieldValue("category", prefilledCategories);

            setFieldValue("meta_title", post_data?.meta_title || "");
            setFieldValue("meta_description", post_data?.meta_description || "");
            setFieldValue("meta_keywords", post_data?.meta_keywords || "");
            setFieldValue("og_tag", post_data?.og_tag || "");
            setFieldValue("schema_markup", post_data?.schema_markup || "");
        }
    }, [isSuccess])

    const bannerSrc = values.banner_image instanceof File ? URL.createObjectURL(values.banner_image) : values.banner_image;
    const err = (name) => (errors[name] && touched[name] ? <p className="bf-form-error">{errors[name]}</p> : null);

    return (
        <>
            <Row className="align-items-center">
                <Col className="text-start">
                    <PageHeader titles="Blogs" active="Edit Blog" items={["Home", "Blog List"]} links={["/dashboard", "/all-posts"]} />
                </Col>
            </Row>
            {(isLoading || load) && <Loader />}
            <Form
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                    handleScrollToError();
                }}
                className="add_category_form"
            >
                <div className="bf-hero">
                    <div>
                        <h4>Edit post</h4>
                        <small>{post_data?.title || ""}</small>
                    </div>
                </div>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>Basic details</h5></div>
                    <div className="bf-card-body">
                        <div className="bf-grid">
                            <Form.Group className="wide">
                                <Form.Label>Title <span className="required_icon">*</span></Form.Label>
                                <Form.Control title="text" name="title" onChange={handleBlogSlug} onBlur={handleBlur} value={values.title} />
                                {err("title")}
                            </Form.Group>
                            <Form.Group>
                                <Form.Label>Slug <span className="required_icon">*</span></Form.Label>
                                <Form.Control title="text" name="slug" onChange={handleChange} onBlur={handleBlur} value={values.slug} />
                                {err("slug")}
                            </Form.Group>
                            <Form.Group>
                                <Form.Label>Status <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="status" onChange={handleChange} onBlur={handleBlur} value={values.status}>
                                    <option value="">select</option>
                                    <option value="true">Active</option>
                                    <option value="false">InActive</option>
                                </Form.Select>
                                {err("status")}
                            </Form.Group>
                            <Form.Group className="wide">
                                <Form.Label>Excerpt <span className="required_icon">*</span></Form.Label>
                                <Form.Control as="textarea" rows={2} title="text" name="excerpt" onChange={handleChange} onBlur={handleBlur} value={values.excerpt} />
                                {err("excerpt")}
                            </Form.Group>
                        </div>
                    </div>
                </section>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>Banner image</h5><small>JPG, JPEG, PNG or WEBP, up to 2MB</small></div>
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
                    <div className="bf-card-head"><h5>Organise</h5></div>
                    <div className="bf-card-body">
                        <div className="bf-grid">
                            <Form.Group>
                                <Form.Label>Category <span className="required_icon">*</span></Form.Label>
                                <SelectWithDragDrop
                                    options={options}
                                    name="category"
                                    value={values.category}
                                    onChange={(selectedOptions) => setFieldValue("category", selectedOptions)}
                                    onBlur={handleBlur}
                                    isMulti
                                    className="select_box rounded-4"
                                    isSearchable
                                />
                                {err("category")}
                            </Form.Group>
                            <Form.Group>
                                <Form.Label>Tags</Form.Label>
                                <SelectWithDragDrop
                                    creatable
                                    options={tagOptions}
                                    name="tags"
                                    value={values.tags}
                                    onChange={(selectedOptions) => setFieldValue("tags", selectedOptions || [])}
                                    onBlur={handleBlur}
                                    className="rounded-4"
                                    isSearchable
                                    placeholder="Add Tags..."
                                    isMulti
                                    closeMenuOnSelect={false}
                                />
                            </Form.Group>
                        </div>
                    </div>
                </section>

                <section className="bf-card">
                    <div className="bf-card-head"><h5>Content <span className="required_icon">*</span></h5></div>
                    <div className="bf-card-body">
                        <SunEditor
                            name="content"
                            onChange={(content) => setFieldValue("content", content)}
                            onBlur={() => setFieldTouched("content", true)}
                            setContents={values.content}
                            setOptions={options_for_sunEditor}
                        />
                        {err("content")}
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
                    <Button type="button" variant="light" onClick={() => navigate("/all-posts")}>Cancel</Button>
                    <Button type="submit" variant="primary" disabled={isLoading || load}>{isLoading ? "Saving..." : "Save post"}</Button>
                </div>
            </Form>
        </>
    );
}
