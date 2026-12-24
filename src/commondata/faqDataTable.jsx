import React, { useEffect, useMemo, useState } from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import Loader from "../layouts/layoutcomponents/loader";
import { openModal } from "../redux/slices/allModalSlice";
import toast from "react-hot-toast";
import moment from "moment";
import { useGetAllFaqQuery, useUpdateFaqStatusMutation } from "../redux/features/faqAPIEndPoint";
import { ListFilters, ListTable, STATUS_FILTERS, StatusSwitch, boundFilters, indexColumn, useListFilters } from "../components/common/ListFilters";
import { allow } from "./permissions";
import { catalogueSlice } from "../redux/services/catalogueSlice";
import { exportProps, useExportAction } from "../utils/fileDownload";

const FILTER_KEYS = ["status"];

function readFaqs(response) {
  const payload = response?.data;
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  const total = Number(payload?.total ?? payload?.pagination?.total);
  return { rows, total: Number.isFinite(total) ? total : rows.length };
}

function FaqStatusSwitch({ row, updateStatus, onSuccess }) {
  const [checked, setChecked] = useState(!!row?.status);
  useEffect(() => setChecked(!!row?.status), [row?.status]);

  const handleStatusChange = async () => {
    const nextStatus = !checked;
    setChecked(nextStatus);
    try {
      const resp = await updateStatus({ id: row._id, formData: { status: nextStatus } });
      if (resp?.data?.http_status_code === 200) {
        onSuccess?.();
        toast.success(resp?.data?.message || "Status updated successfully");
      } else {
        setChecked(!nextStatus);
        toast.error(resp?.data?.message || "Failed to update status");
      }
    } catch (err) {
      setChecked(!nextStatus);
      toast.error(err?.message || "An error occurred");
    }
  };

  return <StatusSwitch disabled={!allow("Faqs", "edit")} checked={checked} onChange={handleStatusChange} />;
}

export default function FaqsDatatable() {
  const dispatch = useDispatch();
  const list = useListFilters(FILTER_KEYS);
  const { data, isLoading, isFetching, refetch } = useGetAllFaqQuery(list.query, { skip: list.skip });
  const fileExport = useExportAction(catalogueSlice.endpoints.getAllFaq, "FAQs", "FAQs downloaded");
  const [updateStatus, { isLoading: loadingStatus }] = useUpdateFaqStatusMutation();
  const { rows, total } = readFaqs(data);

  const columns = useMemo(() => [
    indexColumn(list.currentPage, list.pageSize),
    { id: "question", label: "Question", minWidth: 320, flex: 2, render: (row) => row?.question || "" },
    {
      id: "status",
      label: "Status",
      width: 120,
      sortable: false,
      filterable: false,
      render: (row) => <FaqStatusSwitch row={row} updateStatus={updateStatus} onSuccess={refetch} />,
    },
    { id: "date", label: "Created At", minWidth: 150, flex: 0.6, render: (row) => (row?.createdAt ? moment(row.createdAt).format("DD-MM-YYYY") : "") },
    {
      id: "action",
      label: "Action",
      width: 200,
      align: "center",
      sortable: false,
      filterable: false,
      render: (row) => (
        <div className="action_icon_wrapper d-flex justify-content-center">
          <OverlayTrigger placement="top" overlay={<Tooltip>View</Tooltip>}>
            <Link to={`/cms/faqs/view/${row._id}`}><Button className="btn btn-icon btn-primary me-2"><i className="fe fe-eye"></i></Button></Link>
          </OverlayTrigger>
          {allow("Faqs", "edit") && (
            <OverlayTrigger placement="top" overlay={<Tooltip>Edit</Tooltip>}>
              <Link to={`/cms/faqs/edit/${row._id}`}><Button type="button" className="btn btn-icon btn-warning me-2" variant=""><i className="fe fe-edit"></i></Button></Link>
            </OverlayTrigger>
          )}
          {allow("Faqs", "delete") && (
            <OverlayTrigger placement="top" overlay={<Tooltip>Delete</Tooltip>}>
              <Button type="button" className="btn btn-icon btn-danger" variant="" onClick={() => dispatch(openModal({ componentName: "DeleteFaqs", data: row }))}><i className="fe fe-trash text-white"></i></Button>
            </OverlayTrigger>
          )}
        </div>
      ),
    },
  ], [list.currentPage, list.pageSize, dispatch, refetch, updateStatus]);

  return (
    <>
      {(isLoading || isFetching || loadingStatus) && <Loader />}
      <div className="e-table pb-5">
        <ListFilters
          {...boundFilters(list, {
            placeholder: "Question or answer",
            ...exportProps(fileExport, list.query, list.skip),
            selects: [
              { label: "Status", value: list.filters.status, onChange: (value) => list.setFilter("status", value), options: STATUS_FILTERS },
            ],
          })}
        />
        <ListTable columns={columns} rows={rows} total={total} page={list.currentPage} pageSize={list.pageSize} onPagination={list.onPaginationModelChange} emptyLabel="No FAQs found" />
      </div>
    </>
  );
}
