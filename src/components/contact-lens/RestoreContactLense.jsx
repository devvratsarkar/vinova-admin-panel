import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import Loader from "../../layouts/layoutcomponents/loader";
import { useGetAllContactLensDataQuery, useGetAllDeletedContactLensDataQuery, useGetDeletedFramesQuery, useGetFramesQuery, useRestoreDeleteFrameMutation } from "../../redux/features/framesAPIEndPoint";
import { closeModal } from "../../redux/slices/allModalSlice";

import RestoreModal from "../common/RestoreModal";
export default function RestoreContactLense() {
    const dispatch = useDispatch()
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);


    const { refetch } = useGetAllContactLensDataQuery()
    const { refetch: refetchDeletedLense } = useGetAllDeletedContactLensDataQuery()

    const [restoreData, { isLoading: restoreDataLoading }] = useRestoreDeleteFrameMutation()

    const handleRestore = async () => {
        try {
            const resp = await restoreData(data?._id)
            if (resp?.data?.http_status_code === 200) {
                refetch()
                refetchDeletedLense()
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
