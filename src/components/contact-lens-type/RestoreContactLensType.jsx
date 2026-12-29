import React from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useRestoreContactLensTypeMutation } from "../../redux/features/contactLensTypeAPIEndPoint";
import { closeModal } from "../../redux/slices/allModalSlice";
import RestoreModal from "../common/RestoreModal";

// Restore a contact lens type from the trash (PUT /restore-contact-lens-type/:id); the lists reload through the "ContactLensTypes" tag
export default function RestoreContactLensType() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal);
    const dispatch = useDispatch();
    const [restoreType, { isLoading }] = useRestoreContactLensTypeMutation();

    const handleRestore = async () => {
        try {
            const resp = await restoreType(data?._id);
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
