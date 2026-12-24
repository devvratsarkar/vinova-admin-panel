import React from "react";
import PageHeader from "../../../layouts/layoutcomponents/pageheader";
import { Row, Col, Button, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  useTable,
  useGlobalFilter,
  useSortBy,
  usePagination,
} from "react-table";
import DetailView from "../../common/DetailView";

export const REFUND_COLUMNS = [
  {
    Header: "Refund Amount",
    accessor: "REFUNDAMOUNT",
    className: "text-center wd-15p border-bottom-0 ",
  },
  {
    Header: "Status",
    accessor: "STATUS",
    className: "text-center wd-15p border-bottom-0",
  },
  {
    Header: "Created At",
    accessor: "CREATEDAT",
    className: "text-center wd-15p border-bottom-0 ",
  },
  {
    Header: "Last Update",
    accessor: "LASTUPDATE",
    className: "text-center wd-15p border-bottom-0 ",
  },
];

export const DATATABLE = [
  {
    REFUNDAMOUNT: "$ 150",
    STATUS: "OPEN",
    CREATEDAT: "2 Days",
    LASTUPDATE: "2 Days",
  },
];

const customerData = {
  customer_name: "Rahul Sharma",
  total_dispute: "01",
  response: "0",
  created_at: "2 days",
  last_updated_on: "2 days",
};

export default function ViewDispute() {
  const tableInstance = useTable(
    {
      columns: REFUND_COLUMNS,
      data: DATATABLE,
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  const {
    getTableProps,
    headerGroups,
    getTableBodyProps,
    prepareRow,
    state,
    setGlobalFilter,
    page,
    nextPage,
    previousPage,
    canNextPage,
    canPreviousPage,
    pageOptions,
    gotoPage,
    pageCount,
    setPageSize,
  } = tableInstance;

  const { globalFilter, pageIndex, pageSize } = state;

  return (
    <>
      <Row>
        <Col>
          <Row className="align-items-center">
            <Col>
              <PageHeader
                titles="Support Desk"
                active="View"
                items={["Home","Dispute List"]}
                links={["/dashboard", "/support-desk/disputes"]}
              />
            </Col>
          </Row>
        </Col>
      </Row>
      <DetailView
        title="Order ID - #AV29329"
        badges={[{ label: "Dispute Status: Open", tone: "success" }]}
        actions={
          <>
            <Link className="btn dispute-success-btn text-white" to="/all-orders/order-details/1">
              Order Detail
            </Link>
            <Link className="btn dispute-primary-btn text-white" to="/support-desk/disputes">
              View All Disputes
            </Link>
          </>
        }
        facts={[
          { label: "Order ID", value: "#AV29329" },
          { label: "Refund Request", value: "Amount Rs. 300" },
          { label: "Type", value: "Quantity shortage" },
        ]}
        groups={[
          {
            title: "Message",
            wide: true,
            items: [
              {
                label: "Message",
                value:
                  "Lorem ipsum dolor sit amet consectetur. Tincidunt ipsum ut vitae amet diam accumsan aliquet molestie turpis. Nunc ut lectus amet nulla aliquam suspendisse fames integer. Congue integer quisque quam et vel nullam scelerisque interdum. Euismod est dictum gravida condimentum convallis.",
              },
            ],
          },
          {
            title: "Customer Details",
            last: true,
            items: [
              { label: "Customer Name", value: customerData.customer_name },
              { label: "Total Disputes", value: customerData.total_dispute },
              { label: "Response", value: customerData.response },
              { label: "Created At", value: customerData.created_at },
              { label: "Last Updated On", value: customerData.last_updated_on },
            ],
          },
        ]}
        sections={[
          {
            title: "Refunds",
            content: (
              <div className="data_table_custum">
                <div className="e-table pb-5 table-responsive">
                  <div className="d-block">
                    <select
                      className="my-3"
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                    >
                      {[10, 25, 50].map((pageSize) => (
                        <option key={pageSize} value={pageSize}>
                          Show {pageSize}
                        </option>
                      ))}
                    </select>
                    <GlobalFilter
                      filter={globalFilter}
                      setFilter={setGlobalFilter}
                    />
                  </div>
                </div>
                {/*---------------------------------------------------------------------------*/}
                <Table
                  {...getTableProps()}
                  className="text-nowrap border-bottom table-responsive"
                >
                  <thead>
                    {headerGroups.map((headerGroup) => (
                      <tr {...headerGroup.getHeaderGroupProps()}>
                        {headerGroup.headers.map((column) => (
                          <th
                            {...column.getHeaderProps(
                              column.getSortByToggleProps()
                            )}
                            className={column.className}
                          >
                            <span className="tabletitle">
                              {column.render("Header")}
                            </span>
                            <span>
                              {column.isSorted ? (
                                column.isSortedDesc ? (
                                  <i className="fa fa-angle-down"></i>
                                ) : (
                                  <i className="fa fa-angle-up"></i>
                                )
                              ) : (
                                ""
                              )}
                            </span>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody {...getTableBodyProps()}>
                    {page.map((row, rowIndex) => {
                      prepareRow(row);

                      return (
                        <tr className="text-center" {...row.getRowProps()}>
                          {row.cells.map((cell) => {
                            return (
                              <td
                                {...cell.getCellProps()}
                                className="align-middle"
                              >
                                {cell.render("Cell")}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
                {/*---------------------------------pagination--------------------------------*/}
                <div className="d-block d-sm-flex mt-3">
                  <span>
                    Page <strong>{pageIndex + 1}</strong> of {pageOptions.length}
                  </span>
                  <span className="ms-auto">
                    <Button
                      variant=""
                      className="btn-default tablebutton d-sm-inline d-block me-2 my-2"
                      onClick={() => gotoPage(0)}
                      disabled={!canPreviousPage}
                    >
                      {" Previous "}
                    </Button>
                    <span className="mx-3 border border-dark px-2 py-1 rounded-3 ">
                      <strong>{pageIndex + 1}</strong>
                    </span>
                    <Button
                      variant=""
                      className="btn-default tablebutton me-2 my-2"
                      onClick={() => gotoPage(pageCount - 1)}
                      disabled={!canNextPage}
                    >
                      {" Next "}
                    </Button>
                  </span>
                </div>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}

const GlobalFilter = ({ filter, setFilter }) => {
  return (
    <span className="d-flex ms-auto d-inline-flex float-end">
      <input
        value={filter || ""}
        onChange={(e) => setFilter(e.target.value)}
        className="form-control m-4"
        placeholder="Search..."
      />
    </span>
  );
};
