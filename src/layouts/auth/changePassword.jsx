import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { FiLock } from "react-icons/fi";
import { passwordResetSchema } from "../../commondata/formvalidations";
import { publicRequest } from "../../utils/baseApi";
import toast from "react-hot-toast";
import { AuthField, AuthHeader, AuthSubmit, BackToLogin } from "./authFields";

function ChangePassword() {
    const location = useLocation()

    const queryParams = new URLSearchParams(location.search);
    const userId = queryParams.get("userId");
    const token = queryParams.get("token");


    const [loader, setLoader] = useState(false);
    const navigate = useNavigate()

    document.querySelector("body").classList.add("login-img");



    const initialValues = {
        password: "",
        password_confirmation: "",
    };


    const formik =
        useFormik({
            initialValues: initialValues,
            validationSchema: passwordResetSchema,
            onSubmit: async (values) => {
                try {
                    setLoader(true)
                    const res = await publicRequest.post(`/reset-password/${userId}/${token}`, values);
                    if (res.data.http_status_code === 200) {
                        setLoader(false)
                        toast.success(res.data.message)
                        navigate("/")
                    }
                } catch (error) {
                    setLoader(false)
                    toast.error(error.response?.data?.message || error.message)
                }
            }
        });

    return (
        <>
            <AuthHeader icon={FiLock} title="Set a new password">
                Choose a new password and confirm it below.
            </AuthHeader>
            <form onSubmit={formik.handleSubmit} noValidate>
                <AuthField label="New password" name="password" type="password" icon={FiLock} formik={formik}
                    placeholder="Enter new password" autoComplete="new-password" autoFocus />
                <AuthField label="Confirm password" name="password_confirmation" type="password" icon={FiLock} formik={formik}
                    placeholder="Re-enter new password" autoComplete="new-password" />
                <AuthSubmit loading={loader} loadingText="Saving...">Change password</AuthSubmit>
            </form>
            <BackToLogin />
        </>
    );
}

export default ChangePassword;
