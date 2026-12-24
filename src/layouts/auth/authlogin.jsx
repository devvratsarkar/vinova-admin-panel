import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useFormik } from "formik";
import { useDispatch } from "react-redux";
import { FiLock, FiMail } from "react-icons/fi";
import { UserLoginSchema } from "../../commondata/formvalidations";
import { publicRequest } from "../../utils/baseApi";
import toast from "react-hot-toast";
import { loginSuccess } from "../../redux/slices/authSlice";
import axios from "axios";
import { AuthField, AuthHeader, AuthSubmit } from "./authFields";

function Authlogin() {
  const [IP, setIP] = useState("")

  const [loader, setLoader] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  // const RouteChange = () => {
  //   let path = `/dashboard`;
  //   navigate(path);
  // }
  document.querySelector("body").classList.add("login-img");

  useEffect(() => {
    const fetchIP = async (req, resp) => {
      try {
        const response = await axios.get('https://api.ipify.org?format=json');
        setIP(response.data.ip);
      } catch (error) {
        console.error('error', error);
      }
    }
    fetchIP()
  }, [])

  const getTimezone = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  };

  const initialValues = {
    email: "",
    password: "",
    IP: IP,
    timezone: getTimezone()
  };

  const formik =
    useFormik({
      initialValues: initialValues,
      validationSchema: UserLoginSchema,
      onSubmit: async (values) => {
        try {
          setLoader(true)
          const res = await publicRequest.post("/login", values);
          if (res.data.http_status_code === 200) {
            const { role, country_code } = res.data.data;
            // SuperAdmin: include lang in URL so first get-user/get-global request has lang (avoids duplicate calls)
            const isSuperAdmin = role === "SuperAdmin";
            const langParam = isSuperAdmin
              ? `?lang=${new URLSearchParams(location.search).get("lang") || localStorage.getItem("lang") || "en"}`
              : "";
            const dashboardPath = role === "Optometrist" ? "/optometrist-dashboard/overview" : `/dashboard${langParam}`;
            dispatch(loginSuccess({
              token: res.data.data.token,
              role: res?.data?.data?.role,
              permissions: res.data.data.userPermissions || res.data.data.permissions,
              country_code,
            }));
            setLoader(false)
            toast.success(res.data.message)
            navigate(dashboardPath);
          }
        } catch (error) {
          // console.error('error -----> dfdfdfdfdf', error);
          toast.error(error.response?.data?.message || error.message)
          setLoader(false)
        }
      }
    });

  const { handleSubmit, setValues } = formik;

  useEffect(() => {
    setValues(prevValues => ({
      ...prevValues,
      IP,
      timezone: getTimezone()
    }));
  }, [IP, setValues]);

  return (
    <>
      <AuthHeader title="Sign in">Enter your email and password to continue.</AuthHeader>
      <form onSubmit={handleSubmit} noValidate>
        <AuthField label="Email" name="email" type="email" icon={FiMail} formik={formik}
          placeholder="you@example.com" autoComplete="username" autoFocus />
        <AuthField label="Password" name="password" type="password" icon={FiLock} formik={formik}
          placeholder="Enter your password" autoComplete="current-password" />
        <div className="auth-forgot">
          <Link to={`${import.meta.env.BASE_URL}reset-password`}>Forgot password?</Link>
        </div>
        <AuthSubmit loading={loader} loadingText="Signing in...">Sign in</AuthSubmit>
      </form>
    </>
  );
}

export default Authlogin;
