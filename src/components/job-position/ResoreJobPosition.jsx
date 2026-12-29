import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import Loader from "../../layouts/layoutcomponents/loader";
import { closeModal } from "../../redux/slices/allModalSlice";
import { useGetJobOpeningsQuery, useGetTrashedJobOpeningsQuery, useRestoreJobOpeningMutation, } from "../../redux/features/jobOpeningAPIEndPoint";

import RestoreModal from "../common/RestoreModal";
export default function RestoreJobPosition() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch();

    const { refetch } = useGetJobOpeningsQuery();
    const { refetch: trashRefetch } = useGetTrashedJobOpeningsQuery();

    const [restoreJobPosition, { isLoading }] = useRestoreJobOpeningMutation();


    const handleDelte = async () => {
        try {
            const res = await restoreJobPosition(data._id)
            if (res?.data?.http_status_code === 200) {
                dispatch(closeModal());
                refetch()
                trashRefetch()
                toast.success(res.data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    };
    return (
        <>
            {isLoading && <Loader />}
            <RestoreModal show={isOpen} loading={isLoading} onCancel={() => dispatch(closeModal())} onConfirm={() => handleDelte()} />
        </>
    );
}
