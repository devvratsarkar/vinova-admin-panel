import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useGetAllSoftDeletedLensColorQuery, useGetLensColorQuery, useRestoreDeleteLensColorMutation } from "../../redux/features/lensColorAPIEndPoint";
import { closeModal } from "../../redux/slices/allModalSlice";
import Loader from "../../layouts/layoutcomponents/loader";

import RestoreModal from "../common/RestoreModal";
export default function RestoreLensColor() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch()


    const { refetch } = useGetLensColorQuery()
    const { refetch: deletedRefetch } = useGetAllSoftDeletedLensColorQuery()

    const [restoreData, { isLoading: restoreDataLoading }] = useRestoreDeleteLensColorMutation()

    const handleRestore = async () => {
        try {
            const resp = await restoreData(data?._id)
            if (resp?.data?.http_status_code === 200) {
                refetch()
                deletedRefetch()
                toast.success(resp?.data?.message)
                dispatch(closeModal())
            } else {
                toast.error(resp?.data?.message)
            }
        } catch (err) {
            toast.error(err?.message)
        }

    };
    return (
        <>
            {
                restoreDataLoading && <Loader />
            }
            <RestoreModal show={isOpen} loading={restoreDataLoading} onCancel={() => dispatch(closeModal())} onConfirm={() => handleRestore()} />
        </>
    );
}
