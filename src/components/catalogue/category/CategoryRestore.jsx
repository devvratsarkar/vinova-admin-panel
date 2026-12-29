import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../../redux/slices/allModalSlice";
import Loader from "../../../layouts/layoutcomponents/loader";
import { useGetAllCategoryQuery, useGetAllCategorySelectQuery, useGetAllDeletedCategoryQuery, useRestoreCategoryMutation } from "../../../redux/features/CategoryAPIEndPoint";

import RestoreModal from "../../common/RestoreModal";
export default function CategoryRestore() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch()


    const { refetch } = useGetAllCategoryQuery()
    const { refetch: deletedRefetch } = useGetAllDeletedCategoryQuery()
    const { refetch: selectRefetch } = useGetAllCategorySelectQuery()

    const [restoreData, { isLoading: restoreDataLoading }] = useRestoreCategoryMutation()

    const handleRestore = async () => {
        try {
            console.log("data?._id", data?._id)
            const resp = await restoreData(data?._id)
            if (resp?.data?.http_status_code === 200) {
                refetch()
                deletedRefetch()
                selectRefetch()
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
