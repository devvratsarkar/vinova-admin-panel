import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup"; // Import Yup for validation
import { FiKey, FiMail } from "react-icons/fi";
import { publicRequest } from "../../utils/baseApi";
import toast from "react-hot-toast";
import { AuthField, AuthHeader, AuthSubmit, BackToLogin } from "./authFields";

function ResetEmail() {
    const [loader, setLoader] = useState(false);
    const [sentTo, setSentTo] = useState("");
    document.querySelector("body").classList.add("login-img");

    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email("Invalid email format")
            .required("Email is required"),
    });

    const initialValues = {
        email: "",
    };

    const formik =
        useFormik({
            initialValues: initialValues,
            validationSchema: validationSchema,
            onSubmit: async (values) => {
                try {
                    setLoader(true);
                    const res = await publicRequest.post("/send-reset-email", values);
                    if (res.data.http_status_code === 200) {
                        setLoader(false);
                        toast.success(res.data.message);
                        setSentTo(values.email);
                    }
                } catch (error) {
                    setLoader(false);
                    toast.error(error.response?.data?.message || error.message);
                }
            },
        });

    if (sentTo) {
        return (
            <>
                <AuthHeader icon={FiMail} title="Check your email">
                    We sent password reset instructions to <strong>{sentTo}</strong>.
                    If you don&apos;t see it, check your spam folder.
                </AuthHeader>
                <BackToLogin />
            </>
        );
    }

    return (
        <>
            <AuthHeader icon={FiKey} title="Forgot password?">
                Enter your email and we&apos;ll send you instructions to reset it.
            </AuthHeader>
            <form onSubmit={formik.handleSubmit} noValidate>
                <AuthField label="Email" name="email" type="email" icon={FiMail} formik={formik}
                    placeholder="you@example.com" autoComplete="email" autoFocus />
                <AuthSubmit loading={loader} loadingText="Sending...">Send reset link</AuthSubmit>
            </form>
            <BackToLogin />
        </>
    );
}

export default ResetEmail;
