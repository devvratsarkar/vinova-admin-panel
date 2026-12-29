import React from 'react'
import { Button, Modal } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import Loader from '../../../layouts/layoutcomponents/loader'
import { closeModal } from '../../../redux/slices/allModalSlice'
import { useGetAllMembershipPlansQuery, useGetTrashedMembershipPlansQuery, useRestoreMembershipPlanMutation } from '../../../redux/features/membershipPlanAPIEndPoint'

import RestoreModal from "../../common/RestoreModal";
export default function RestoreMembershipPlan() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal)
    const dispatch = useDispatch()
    const { refetch } = useGetAllMembershipPlansQuery()
    const { refetch: trashRefetch } = useGetTrashedMembershipPlansQuery()
    const [restorePlan, { isLoading }] = useRestoreMembershipPlanMutation()

    const handleRestore = async () => {
        const res = await restorePlan(data?._id || data?.id)
        if (res?.data?.http_status_code === 200) {
            refetch()
            trashRefetch()
            toast.success(res.data.message)
            dispatch(closeModal())
        }
    }

    return (
        <>
            {isLoading && <Loader />}
            <RestoreModal show={isOpen} loading={isLoading} onCancel={() => dispatch(closeModal())} onConfirm={handleRestore} />
        </>
    )
}
