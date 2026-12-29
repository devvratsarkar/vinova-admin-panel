import React from "react";
import { Button, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeModal } from "../../../redux/slices/allModalSlice";
import Loader from "../../../layouts/layoutcomponents/loader";
import RestoreModal from "../../common/RestoreModal";
// import { useGetAllNotificationQuery, useGetAllPushNotificationQuery, useGetDeletedNotificationQuery, useGetDeletedPushNotificationQuery, useRestoreNotificationMutation, useRestorePushNotificationMutation } from "../../../redux/features/supportDeskEndPoint";

export default function RestorePushNotification() {
    const { isOpen, data, } = useSelector((state) => state.allCommonModal);
    // const [restorePushNotification, { isLoading }] = useRestorePushNotificationMutation()
    // const { refetch } = useGetAllPushNotificationQuery();
    // const { refetch: refchDeleted } = useGetDeletedPushNotificationQuery();
    const dispatch = useDispatch();
    const handleRestore = async () => {
        try {
            // const response = await restorePushNotification(data.id);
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
