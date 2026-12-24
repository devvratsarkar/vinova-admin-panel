import React from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { useFormik } from 'formik'
import { useDispatch, useSelector } from 'react-redux'
import { RxCross2 } from 'react-icons/rx'
import toast from 'react-hot-toast'
import { TagsValidationForm } from '../../../commondata/formvalidations'
import { closeModal } from '../../../redux/slices/allModalSlice'
import Loader from '../../../layouts/layoutcomponents/loader'
import { useGetAllBlogsTagsQuery } from '../../../redux/features/getApiSecond'
import { useEditBlogTagMutation } from '../../../redux/features/postApiSecond'
import '../../affiliate/AffiliateModal.css'

export default function EditBlogTags() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal)
    const dispatch = useDispatch()
    const close = () => dispatch(closeModal())
    const [editBlogTag, { isLoading }] = useEditBlogTagMutation()
    const { refetch } = useGetAllBlogsTagsQuery()

    const { values, errors, handleBlur, touched, handleChange, handleSubmit } = useFormik({
        enableReinitialize: true,
        initialValues: { name: data?.name || '' },
        validationSchema: TagsValidationForm,
        onSubmit: async (vals) => {
            try {
                const response = await editBlogTag({ id: data._id || data.id, data: vals })
                if (response?.data?.http_status_code === 200 || response?.data?.http_status_code === 201) {
                    refetch()
                    close()
                } else if (response.error) {
                    toast.error(response.error)
                }
            } catch (error) {
                console.error(error)
            }
        },
    })

    return (
        <Modal show={isOpen} onHide={close} centered className="am">
            {isLoading && <Loader />}
            <Form onSubmit={handleSubmit}>
                <div className="am-head">
                    <div><h4>Edit blog tag</h4><small>{data?.name}</small></div>
                    <button type="button" className="am-close" aria-label="Close" onClick={close}><RxCross2 /></button>
                </div>
                <div className="am-body">
                    <Form.Group>
                        <Form.Label>Name <span className="text-danger">*</span></Form.Label>
                        <Form.Control name="name" placeholder="Tag name" value={values.name} onChange={handleChange} onBlur={handleBlur} autoFocus />
                        {errors.name && touched.name ? <p className="text-danger small mb-0 mt-1">{errors.name}</p> : null}
                    </Form.Group>
                </div>
                <div className="am-foot">
                    <Button variant="light" type="button" onClick={close}>Cancel</Button>
                    <Button variant="primary" type="submit" disabled={isLoading}>Save changes</Button>
                </div>
            </Form>
        </Modal>
    )
}
