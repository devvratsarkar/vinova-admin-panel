import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import Loader from "../../layouts/layoutcomponents/loader";
import { closeModal } from "../../redux/slices/allModalSlice";
import { useGetAllDeletedOptometristStoreDataQuery, useGetAllOptometristStoreDataQuery, useRestoreDeleteOptometristStoreMutation } from "../../redux/features/optometristAPIEndPoint";

import RestoreModal from "../common/RestoreModal";
export default function RestoreOptometristStore() {
    const dispatch = useDispatch()
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);


    const { refetch } = useGetAllOptometristStoreDataQuery()
    const { refetch: refetchDeletedLense } = useGetAllDeletedOptometristStoreDataQuery()

    const [restoreDeleteOptometristStore, { isLoading: restoreDataLoading }] = useRestoreDeleteOptometristStoreMutation()

    const handleRestore = async () => {
        try {
            const resp = await restoreDeleteOptometristStore(data?._id)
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
