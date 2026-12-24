import React from "react";
import { Row, Col, Button, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import { useParams } from "react-router-dom";
import OrderDetailsData, { ORDER_STATUS } from "./OrderDetailsData";
import "./OrderDetails.css";
import CustomerDetails from "./CustomerDetails";
import { useGetAllOrdersQuery, useGetSingleOrderQuery, useUpdateOrderStatusMutation } from "../../redux/features/ordersAPIEndPoint";
import Loader from "../../layouts/layoutcomponents/loader";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";


export default function OrdersDetails() {
  const { id } = useParams();
  const { data, isError, error, isLoading: loading, isFetching, isSuccess, refetch: refetchSingle } = useGetSingleOrderQuery(id);
  const singleOrder = data?.data || [];
  const { refetch } = useGetAllOrdersQuery()
  const [updateStatus, { isLoading }] = useUpdateOrderStatusMutation();

  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const permissions = JSON.parse(localStorage.getItem("permissions") || "{}");
  const showOrderEdit = role === "SuperAdmin" || (permissions.Order?.includes("edit"));

  const initialValues = {
    status: singleOrder?.status || "",
    remarks: singleOrder?.remarks || ""
  }
  const formikStatus = useFormik({
    initialValues: initialValues,
    validationSchema: Yup.lazy(() => {
      if (formikStatus.values.status === "pending" || formikStatus.values.status === "dispatched" || formikStatus.values.status === "delivered" || formikStatus.values.status === "accepted" || formikStatus.values.status === "processed" || formikStatus.values.status === "packed") {
        return Yup.object().shape({
          status: Yup.string().required("This field is required."),
        });
      } else {
        return Yup.object().shape({
          status: Yup.string().required("This field is required."),
          remarks: Yup.string().required("This field is required."),
        });
      }
    }),
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {

        const response = await updateStatus({ orderBody: values, orderId: id });
        if (response?.data?.http_status_code === 200) {
          // if (values.status === "delivered" && values.isPaid) {
          //   await updatePaymentStatus(id)

          // }
          refetch()
          refetchSingle()
          toast.success(response?.data?.message)
          navigate("/orders")
        }
        else {
          toast.error(response?.data?.message)
        }
      } catch (error) {
        console.error("Failed to update order status:", error);
      }
    },
  })

  return (
    <>
      {(loading || isLoading) && <Loader />}
      <Row>
        <Col>
          <Row className="align-items-center">
            <Col>
              <PageHeader
                titles="Orders"
                active="Order Details"
                items={["Home", "Order List"]}
                links={["/dashboard", "/orders"]}
              />
            </Col>
          </Row>
        </Col>
      </Row>
      <Form onSubmit={formikStatus.handleSubmit} className="od">
        <Row>
          <Col xl={8} lg={7} md={12}>
            <OrderDetailsData singleOrder={singleOrder} showOrderEdit={showOrderEdit} />
          </Col>
          <Col xl={4} lg={5} md={12}>
            {showOrderEdit && (
              <section className="od-card">
                <div className="od-card-head"><h3><i className="fe fe-refresh-cw"></i>Update Status</h3></div>
                <div className="od-card-body">
                  <Form.Label className="small text-muted mb-1">Order status</Form.Label>
                  <Form.Select name="status" value={formikStatus.values.status} onChange={formikStatus.handleChange} onBlur={formikStatus.handleBlur}>
                    {Object.entries(ORDER_STATUS).map(([value, info]) => (
                      <option key={value} value={value}>{info.label}</option>
                    ))}
                  </Form.Select>
                  {formikStatus.errors.status && formikStatus.touched.status && <p className="error mb-0 mt-1">{formikStatus.errors.status}</p>}

                  {["rejected", "hold", "cancelled"].includes(formikStatus.values.status) && (
                    <div className="od-reason">
                      <Form.Label className="small text-muted mb-1">Reason for rejection / hold / cancellation</Form.Label>
                      <Form.Control as="textarea" rows={3} name="remarks" value={formikStatus.values.remarks} onChange={formikStatus.handleChange} onBlur={formikStatus.handleBlur} />
                      {formikStatus.errors.remarks && formikStatus.touched.remarks && <p className="error mb-0 mt-1">{formikStatus.errors.remarks}</p>}
                    </div>
                  )}

                  <Button type="submit" className="w-100 mt-3" disabled={formikStatus.values.status === singleOrder?.status}>
                    Update Status
                  </Button>
                  <Link to="/notification/add-notification" state={{ order_data: singleOrder }} className="btn btn-outline-primary w-100 mt-2">
                    Resend Order Notification
                  </Link>
                </div>
              </section>
            )}

            <CustomerDetails singleOrder={singleOrder} />

            <section className="od-card">
              <div className="od-card-head"><h3><i className="fe fe-clock"></i>Order History</h3></div>
              <div className="od-card-body">
                {singleOrder?.orderStatusHistory?.length > 0 ? (
                  <ul className="od-timeline">
                    {singleOrder.orderStatusHistory.map((item, index) => (
                      <li key={index}>
                        <p>{item?.message}</p>
                        <small>{[item?.createdBy?.name, item?.createdAt].filter(Boolean).join(" · ")}</small>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted mb-0">No order status history available.</p>
                )}
              </div>
            </section>
          </Col>
        </Row>
      </Form>
    </>
  );
}
