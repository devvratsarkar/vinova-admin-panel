import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../redux/slices/allModalSlice";
import Loader from "../../layouts/layoutcomponents/loader";
import { useGetAllInventoryTrashVariantsQuery, useGetAllInventoryVariantsQuery, useRestoreDeleteInventoryMutation } from "../../redux/features/inventory";


import RestoreModal from "../common/RestoreModal";
export default function RestoreInventoryWithVariant() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);

    const [RestoreInventoryWithVariant, { isLoading }] = useRestoreDeleteInventoryMutation()
    const { refetch } = useGetAllInventoryVariantsQuery();
    const { refetch: refchDeleted } = useGetAllInventoryTrashVariantsQuery();
    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            // the trash list gives the product as data.product (and _id); the older trash API gave data.product_id
            const productId = data?.product?._id || data?.product_id || data?._id;
            if (!productId) {
                toast.error("Product id not found");
                return;
            }
            const response = await RestoreInventoryWithVariant(productId);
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
