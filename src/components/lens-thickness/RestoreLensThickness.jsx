import React from "react";
import { Button, Modal } from "react-bootstrap";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import Loader from "../../layouts/layoutcomponents/loader";
import { closeModal } from "../../redux/slices/allModalSlice";
import { useGetAllLensQuery, useGetDeletedLensQuery, useRestoreDeleteLensMutation } from "../../redux/features/LensAPIEndPoint";
import { useDispatch } from "react-redux";
import { useGetAllDeletedFiltersQuery, useGetAllFiltersQuery, useRestoreDeleteFiltersMutation } from "../../redux/features/FiltersAPIEndPoint";
import { useGetAllDeletedLensThicknessQuery, useGetAllLensThicknessQuery, useRestoreDeleteLensThicknessMutation } from "../../redux/features/lensThicknessAPIEndPoint";

import RestoreModal from "../common/RestoreModal";
export default function RestoreLensThickness() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch()

    const { refetch } = useGetAllLensThicknessQuery()
    const { refetch: deletedRefetch } = useGetAllDeletedLensThicknessQuery()

    const [restoreData, { isLoading: restoreDataLoading }] = useRestoreDeleteLensThicknessMutation()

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
            <RestoreModal show={isOpen} loading={restoreDataLoading} onCancel={() => dispatch(closeModal())} onConfirm={handleRestore} />
        </>
    );
}
