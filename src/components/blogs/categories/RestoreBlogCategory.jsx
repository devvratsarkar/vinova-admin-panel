import React from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useRestoreDeletedBlogCategoryMutation } from "../../../redux/features/postApiSecond";
import { useGetAllBlogsCategoryQuery, useGetAllBlogsCategoryTrashQuery } from "../../../redux/features/getApiSecond";
import Loader from "../../../layouts/layoutcomponents/loader";
import { closeModal } from "../../../redux/slices/allModalSlice";

import RestoreModal from "../../common/RestoreModal";
export default function RestoreBlogCategory() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);
    const [restoreDeletedBlogCategory, { isLoading }] = useRestoreDeletedBlogCategoryMutation()
    const { refetch } = useGetAllBlogsCategoryQuery();
    const { refetch: refchDeleted } = useGetAllBlogsCategoryTrashQuery();

    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            const response = await restoreDeletedBlogCategory(data._id);
            if (response?.data?.http_status_code === 200) {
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
