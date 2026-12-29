import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../redux/slices/allModalSlice";
import Loader from "../../layouts/layoutcomponents/loader";
import { useGetAllBlogsQuery, useGetTrashedBlogsQuery } from "../../redux/features/getApiSecond";
import { useRestoreDeletedPostMutation } from "../../redux/features/postApiSecond";

import RestoreModal from "../common/RestoreModal";
export default function RestorePost() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);
    const [restoreDeletedPost, { isLoading }] = useRestoreDeletedPostMutation()
    const { refetch } = useGetAllBlogsQuery();
    const { refetch: refchDeleted } = useGetTrashedBlogsQuery();

    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            const response = await restoreDeletedPost(data._id);
            if (response?.data?.http_status_code === 201) {
                refetch()
                refchDeleted()
                dispatch(closeModal())
            }
        } catch (error) {
            console.error(error);
            toast.error(error.message)
        }

    };
    return (
        <div>
            <RestoreModal show={isOpen} loading={isLoading} onCancel={() => dispatch(closeModal())} onConfirm={() => handleRestore()} />
        </div>
    );
}
