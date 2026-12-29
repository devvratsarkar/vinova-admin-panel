import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast"; import { closeModal } from "../../redux/slices/allModalSlice";
import Loader from "../../layouts/layoutcomponents/loader";
import { useGetAllQuestionsQuery, useGetAllSoftDeletedQuestionsQuery, useRestoreDeletedQuestionMutation } from "../../redux/features/questionsAPIEndPoint";

import RestoreModal from "../common/RestoreModal";
export default function RestoreQuestion() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch()


    const { refetch } = useGetAllQuestionsQuery()
    const { refetch: deletedRefetch } = useGetAllSoftDeletedQuestionsQuery()

    const [restoreData, { isLoading: restoreDataLoading }] = useRestoreDeletedQuestionMutation()

    const handleRestore = async () => {
        try {
            const resp = await restoreData(data?.id)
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
