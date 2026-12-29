import React from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useRestoreMaterialMutation } from "../../redux/features/materialAPIEndPoint";
import { closeModal } from "../../redux/slices/allModalSlice";
import RestoreModal from "../common/RestoreModal";

// Restore a material from the trash (PUT /restore-material/:id); the lists reload through the "Materials" tag
export default function RestoreMaterial() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch();
    const [restoreMaterial, { isLoading }] = useRestoreMaterialMutation();

    const handleRestore = async () => {
        try {
            const resp = await restoreMaterial(data?._id || data?.id);
            if (resp?.data?.http_status_code === 200) {
                toast.success(resp.data.message);
                dispatch(closeModal());
            } else {
                toast.error(resp?.data?.message || resp?.error?.data?.message || "Failed to restore");
            }
        } catch (err) {
            toast.error(err?.message);
        }
    };

    return <RestoreModal show={isOpen} loading={isLoading} onCancel={() => dispatch(closeModal())} onConfirm={handleRestore} />;
}
