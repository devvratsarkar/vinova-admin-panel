import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../../redux/slices/allModalSlice";
import Loader from "../../../layouts/layoutcomponents/loader";
import { useDeleteCustomFieldValueMutation, useGetAllCustomFieldValuesQuery, useGetAllDeletedCustomFieldValueQuery, useSoftDeleteCustomFieldValueMutation } from "../../../redux/features/customFieldValueAPIEndPoint";

export default function DeleteFieldValue() {

    const dispatch = useDispatch();
    const { isOpen, data, softDelete } = useSelector((state) => state.allCommonModal);
    console.log("data", data)
    const { refetch } = useGetAllCustomFieldValuesQuery(data?.row?.custom_id);
    const { refetch: trashFetched } = useGetAllDeletedCustomFieldValueQuery(data?.row?.custom_id);
    const [deleteCustomFieldValues, { isLoading }] = useSoftDeleteCustomFieldValueMutation();
    const [permanentDeleteCustomFieldValues, { isLoading: loading }] = useDeleteCustomFieldValueMutation();
    const handleDelte = async () => {
        try {
            const res = softDelete ? await deleteCustomFieldValues(data?.row?._id) : await permanentDeleteCustomFieldValues(data?.row?._id)
            if (res?.data?.http_status_code === 200) {
                refetch()
                trashFetched()
                toast.success(res.data.message)
                dispatch(closeModal());
            } else {
                toast.error(res.data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    };
    return (
        <div>
            <Modal show={isOpen}>
                <Modal.Header className="modal_header border-0 border-bottom-0">
                    <Modal.Title as="h4" className="fw-semibold lh-1 my-auto text-center">
                        Delete Confirmation
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">
                    {softDelete ? "Are you sure you want to delete this data?" : "Are you sure you want to delete this data permanently?"}
                    {isLoading && <Loader /> || loading && <Loader />}
                </Modal.Body>
                <Modal.Footer className="justify-content-center">
                    <Button className="btn btn-outline-default cancel_button" variant="" onClick={() => dispatch(closeModal())} >
                        Cancel
                    </Button>
                    <Button className="btn btn-danger" variant="danger" onClick={() => handleDelte()} >
                        Delete
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}
