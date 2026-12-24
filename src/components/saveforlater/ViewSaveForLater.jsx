import React from "react";
import { Button, Modal } from "react-bootstrap";
import productImage from "../../assets/images/dashboard/inventory.png";
import DetailView from "../common/DetailView";

export default function ViewSaveForLater({ show, hide }) {
  return (
    <div>
      <Modal show={show}>
        <Modal.Header className="">
          <Modal.Title as="h4" className="fw-semibold lh-1 my-auto text-center">
            Saved For Later Details
          </Modal.Title>
          <Button
            onClick={() => hide(false)}
            className="btn-close text-dark"
            variant=""
          >
            <i className="fe fe-x"></i>
          </Button>
        </Modal.Header>
        <Modal.Body>
          <DetailView
            compact
            title="Rahul Sharma"
            facts={[
              { label: "Customer Name", value: "Rahul Sharma" },
              { label: "Email", value: "rahulsharma123@gmail.com" },
              { label: "Member Since", value: "jan 2023" },
            ]}
            sections={[
              {
                title: "Products",
                content: (
                  <div className="dv-table-wrap">
                    <table className="table text-nowrap text-md-nowrap mg-b-0">
                      <thead className="border-bottom">
                        <tr>
                          <th className="text-start">Product Name</th>
                          <th>Image</th>
                          <th>Quantity</th>
                          <th>price</th>
                        </tr>
                      </thead>
                      <tbody className="border-0">
                        <tr>
                          <td>Dabur ChawanPrash</td>
                          <td>
                            <img src={productImage} alt="product image" />
                          </td>
                          <td>01</td>
                          <td>Rs. 300.00</td>
                        </tr>
                        <tr>
                          <td>Dabur ChawanPrash</td>
                          <td>
                            <img src={productImage} alt="product image" />
                          </td>
                          <td>01</td>
                          <td>Rs. 300.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ),
              },
            ]}
          />
        </Modal.Body>
      </Modal>
    </div >
  );
}
