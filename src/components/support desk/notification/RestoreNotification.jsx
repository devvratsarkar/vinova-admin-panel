import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../../redux/slices/allModalSlice";
import Loader from "../../../layouts/layoutcomponents/loader";
import RestoreModal from "../../common/RestoreModal";
// import { useGetAllNotificationQuery, useGetDeletedNotificationQuery, useRestoreNotificationMutation } from "../../../redux/features/supportDeskEndPoint";

export default function RestoreNotification() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);
    // const [restoreNotification, { isLoading }] = useRestoreNotificationMutation()
    // const { refetch } = useGetAllNotificationQuery();
    // const { refetch: refchDeleted } = useGetDeletedNotificationQuery();
    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            // const response = await restoreNotification({ notificationID: data.id });
            // if (response?.data?.http_status_code === 200) {
            //     toast.success(response.data.message)
            //     refetch()
            //     refchDeleted()
            //     dispatch(closeModal())
            // }
        } catch (error) {
            console.error(error);
            toast.error(error.message)
        }

    };
    return (
        <div>
            <RestoreModal show={isOpen} onCancel={() => dispatch(closeModal())} onConfirm={() => handleRestore()} />
        </div>
    );
}
