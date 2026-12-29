import React from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useGetAllBlogsTagsQuery, useGetAllBlogsTagsTrashQuery } from "../../../redux/features/getApiSecond";
import { useRetoreDeleteBlogTagMutation } from "../../../redux/features/postApiSecond";
import { closeModal } from "../../../redux/slices/allModalSlice";
import Loader from "../../../layouts/layoutcomponents/loader";

import RestoreModal from "../../common/RestoreModal";
export default function RestoreBlogTags() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);
    const [retoreDeleteBlogTag, { isLoading }] = useRetoreDeleteBlogTagMutation()
    const { refetch } = useGetAllBlogsTagsQuery();
    const { refetch: refchDeleted } = useGetAllBlogsTagsTrashQuery();

    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            const response = await retoreDeleteBlogTag(data._id);
            if (response?.data?.http_status_code === 201) {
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
