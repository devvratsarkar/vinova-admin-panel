import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { closeModal } from "../../redux/slices/allModalSlice";
import Loader from "../../layouts/layoutcomponents/loader";
import toast from "react-hot-toast";
import { useGetBrandsQuery, useGetBrandsSelectQuery, useGetDeletedBrandsQuery, useRestoreDeleteBrandMutation } from "../../redux/features/BrandAPIEndpoint";

import RestoreModal from "../common/RestoreModal";
export default function BrandRestore() {
    const dispatch = useDispatch()
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);

    const { refetch } = useGetBrandsQuery()
    const { refetch: refetchDeleted } = useGetDeletedBrandsQuery()
    const { refetch: refetchSelect } = useGetBrandsSelectQuery()


    const [softDeleteData, { isLoading: loadingSoftDelete }] = useRestoreDeleteBrandMutation()

    const handleRestore = async () => {
        try {
            const resp = await softDeleteData(data?._id)

            if (resp?.data?.http_status_code === 200) {
                refetch()
                refetchDeleted()
                refetchSelect()
                toast.success(resp?.data?.message)
                dispatch(closeModal())
            } else {
                toast.error(resp?.data?.message)
            }
        } catch (err) {
            toast.error(err?.message)
        }

    }
    return (
        <>
            {
                loadingSoftDelete && <Loader />
            }
            <RestoreModal show={isOpen} loading={loadingSoftDelete} onCancel={() => dispatch(closeModal())} onConfirm={handleRestore} />
        </>
    );
}
