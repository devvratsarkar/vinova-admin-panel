import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../../redux/slices/allModalSlice";
import Loader from "../../../layouts/layoutcomponents/loader";
import { useGetAllCustomFieldValuesQuery, useGetAllDeletedCustomFieldValueQuery, useRestoreCustomFieldValueMutation } from "../../../redux/features/customFieldValueAPIEndPoint";

import RestoreModal from "../../common/RestoreModal";
export default function CustomFieldValueRestore() {
    const dispatch = useDispatch();
    const { isOpen, data, softDelete } = useSelector((state) => state.allCommonModal);
    console.log("data", data)
    const { refetch } = useGetAllCustomFieldValuesQuery(data?.id);
    const { refetch: trashFetched } = useGetAllDeletedCustomFieldValueQuery(data?.id);
    const [restoreCustomFieldValues, { isLoading }] = useRestoreCustomFieldValueMutation();
    const handleRestore = async () => {
        try {
            const res = await restoreCustomFieldValues(data?.row?._id)
            if (res?.data?.http_status_code === 200) {
                dispatch(closeModal());
                refetch()
                trashFetched()
                toast.success(res.data.message)
            }
        } catch (error) {
            console.error('hh', error);
            toast.error(error.message)
        }
    };
    return (
        <div>
            <RestoreModal show={isOpen} loading={isLoading} onCancel={() => dispatch(closeModal())} onConfirm={() => handleRestore()} />
        </div>
    );
}
