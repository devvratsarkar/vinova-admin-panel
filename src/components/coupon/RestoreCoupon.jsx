import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../redux/slices/allModalSlice";
import Loader from "../../layouts/layoutcomponents/loader";
import { useGetAllCouponsQuery, useGetTrashedCouponsQuery, useRestoreCouponMutation } from "../../redux/features/couponAPIEndPoint";


import RestoreModal from "../common/RestoreModal";
export default function RestoreCoupon() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);

    const { refetch } = useGetAllCouponsQuery();
    const { refetch: refchDeleted } = useGetTrashedCouponsQuery();

    const [restoreCoupon, { isLoading }] = useRestoreCouponMutation()
    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            const response = await restoreCoupon(data._id);
            if (response?.data?.http_status_code === 200) {
                toast.success(response.data.message)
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
