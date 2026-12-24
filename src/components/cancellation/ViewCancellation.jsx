import React from 'react'
import { Button, Col, Row } from 'react-bootstrap'
import PageHeader from '../../layouts/layoutcomponents/pageheader'
import inventoryImage from "../../assets/images/dashboard/inventory.png";
import { openModal } from '../../redux/slices/allModalSlice';
import { useDispatch } from 'react-redux';
import DetailView from '../common/DetailView';

export default function ViewCancellation() {
    const dispatch = useDispatch();
    return (
        <>
            <Row className="align-items-center">
                <Col>
                    <PageHeader titles="Cancellation" active="View Cancellation" items={["Home"]} links={["/dashboard"]} />
                </Col>
            </Row>
            <DetailView
                title="Order ID - #19282982"
                badges={[{ label: "Status - New", tone: "accent" }]}
                actions={
                    <>
                        <Button className="btn btn-success w-auto" variant="success" onClick={() => { dispatch(openModal({ componentName: 'ApproveCancellation', data: 'test' })) }}>Approve</Button>
                        <Button className="btn btn-danger w-auto" variant="danger" onClick={() => { dispatch(openModal({ componentName: 'DeclineCancellation', data: 'test' })) }}>Reject</Button>
                    </>
                }
                highlight={{ label: "Grand Total", value: "Rs. 500" }}
                facts={[
                    { label: "Payment Status", value: "Successful" },
                    { label: "Items For Cancellation", value: "2/5" },
                    { label: "Requested At", value: "20.04.204 at 9:15 AM" },
                ]}
                groups={[
                    {
                        title: "Customer",
                        items: [
                            { label: "Customer Name", value: "Rahul Sharma" },
                            { label: "Country", value: "India" },
                            { label: "Email", value: "rahulSharma123@gmail.com" },
                            { label: "Member Since", value: "Jan 2023" },
                        ],
                    },
                    {
                        title: "Cancellation reason",
                        wide: true,
                        last: true,
                        items: [{ label: "Reason", value: "The product is no longer required as doctor has changed my medicines on urgent basis. Kindly cancel the medicines and refund my money." }],
                    },
                ]}
                sections={[
                    {
                        title: "Items",
                        content: (
                            <div className="dv-table-wrap">
                                <table className="table align-middle text-nowrap mb-0">
                                    <thead>
                                        <tr>
                                            <th>Product Name</th>
                                            <th>Image</th>
                                            <th>Quantity</th>
                                            <th>Price</th>
                                            <th>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>Dabur chawanprash</td>
                                            <td><img src={inventoryImage} alt="Product Image" className={`inventory_product_image`} /></td>
                                            <td>01</td>
                                            <td>Rs. 300.00</td>
                                            <td>Rs. 300.00</td>
                                        </tr>
                                        <tr>
                                            <td>Dabur chawanprash</td>
                                            <td><img src={inventoryImage} alt="Product Image" className={`inventory_product_image`} /></td>
                                            <td>01</td>
                                            <td>Rs. 200.00</td>
                                            <td>Rs. 200.00</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        ),
                    },
                ]}
            />
        </>
    )
}
