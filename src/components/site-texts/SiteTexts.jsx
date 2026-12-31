import React, { useMemo, useState } from "react";
import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import toast from "react-hot-toast";
import { RxCross2 } from "react-icons/rx";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { ListTable, indexColumn, useListFilters } from "../common/ListFilters";
import {
  useAddSiteTextMutation,
  useGetAllSiteTextsQuery,
  useUpdateSiteTextMutation,
} from "../../redux/features/siteTextAPIEndPoint";
import "../orders/OrderDetails.css";
import "../affiliate/AffiliateModal.css";
import "./SiteTexts.css";

const MAX_LENGTH = 500;
const SAVED = "Saved. It will show on the website in 1-2 minutes.";
const MISSING_OPTIONS = [
  { value: "", label: "All texts" },
  { value: "persian", label: "Persian missing" },
  { value: "arabic", label: "Arabic missing" },
];

const empty = { english: "", persian: "", arabic: "" };
const isEmpty = (value) => !String(value ?? "").trim();

// the list comes as { data: { items, total } }; a plain array or data.data is accepted too
function readTexts(response) {
  const payload = response?.data;
  const items = Array.isArray(payload) ? payload : Array.isArray(payload?.items) ? payload.items : Array.isArray(payload?.data) ? payload.data : [];
  const total = Number(payload?.total ?? payload?.pagination?.total ?? response?.total);
  return { items, total: Number.isFinite(total) ? total : items.length };
}

function Cell({ value, rtl }) {
  if (isEmpty(value)) return <span className="text-muted">—</span>;
  return <span className={`st-cell ${rtl ? "st-rtl" : ""}`} title={value}>{value}</span>;
}

export default function SiteTexts() {
  const { can } = usePermissions();
  const list = useListFilters(["missing"]);
  const { data, isLoading, isFetching } = useGetAllSiteTextsQuery(list.query);
  const [addSiteText, { isLoading: adding }] = useAddSiteTextMutation();
  const [updateSiteText, { isLoading: updating }] = useUpdateSiteTextMutation();
  const { items, total } = useMemo(() => readTexts(data), [data]);

  const [form, setForm] = useState(null); // { id?, english, persian, arabic }
  const isEdit = Boolean(form?.id);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const close = () => setForm(null);

  const save = async (event) => {
    event.preventDefault();
    const english = form.english.trim();
    const persian = form.persian.trim();
    const arabic = form.arabic.trim();
    if (!isEdit) {
      if (!english) return toast.error("English text is required");
      if (!persian && !arabic) return toast.error("Enter the Persian or the Arabic translation");
    }
    // an error (for example "This text already exists. Please edit it.") is shown by the API layer
    const res = isEdit
      ? await updateSiteText({ id: form.id, body: { persian, arabic } })
      : await addSiteText({ english, persian, arabic });
    if (res?.error) return;
    toast.success(SAVED);
    close();
  };

  const columns = [
    indexColumn(list.currentPage, list.pageSize),
    { id: "english", label: "English", minWidth: 260, flex: 1, sortable: false, render: (row) => <b className="st-cell" title={row.english}>{row.english}</b> },
    { id: "persian", label: "Persian", minWidth: 240, flex: 1, sortable: false, render: (row) => <Cell value={row.persian} rtl /> },
    { id: "arabic", label: "Arabic", minWidth: 240, flex: 1, sortable: false, render: (row) => <Cell value={row.arabic} rtl /> },
    ...(can("SiteText", "edit")
      ? [{
        id: "action",
        label: "Action",
        width: 110,
        align: "center",
        sortable: false,
        filterable: false,
        render: (row) => (
          <div className="action_icon_wrapper d-flex justify-content-center">
            <Button type="button" className="btn btn-icon btn-primary" variant="" title="Edit" onClick={() => setForm({ id: row.id || row._id, english: row.english || "", persian: row.persian || "", arabic: row.arabic || "" })}>
              <i className="fe fe-edit"></i>
            </Button>
          </div>
        ),
      }]
      : []),
  ];

  return (
    <>
      {(isLoading || isFetching || adding || updating) && <Loader />}
      <Row className="align-items-center">
        <Col>
          <PageHeader titles="Website Translations" active="Website Translations" items={["Home"]} links={["/dashboard"]} />
        </Col>
        {can("SiteText", "add") && (
          <Col className="text-end d-flex justify-content-end">
            <Button variant="primary" className="me-3" onClick={() => setForm({ ...empty })}>
              <i className="fe fe-plus me-1"></i>Add
            </Button>
          </Col>
        )}
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body className="data_table px-0">
              <div className="st-bar">
                <div>
                  <div className="st-label">Search</div>
                  <Form.Control aria-label="Search" placeholder="Search English, Persian or Arabic" value={list.searchTerm} onChange={(e) => list.setSearchTerm(e.target.value)} />
                </div>
                <div>
                  <div className="st-label">Show</div>
                  <Form.Select aria-label="Show" value={list.filters.missing} onChange={(e) => list.setFilter("missing", e.target.value)}>
                    {MISSING_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </Form.Select>
                </div>
                <div>
                  <Button type="button" variant="link" size="sm" className="p-0 text-decoration-none fw-semibold" onClick={list.clearFilters} disabled={!list.hasFilters}>
                    Clear filters
                  </Button>
                </div>
              </div>
              <div className="e-table pb-4">
                <ListTable
                  columns={columns}
                  rows={items}
                  total={total}
                  page={list.currentPage}
                  pageSize={list.pageSize}
                  onPagination={list.onPaginationModelChange}
                  emptyLabel="No translations found"
                  getRowKey={(row) => row.id || row._id || row.english}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={Boolean(form)} onHide={close} centered size="lg" className="am">
        {form && (
          <Form onSubmit={save} noValidate>
            <div className="am-head">
              <div>
                <h4>{isEdit ? "Edit translation" : "Add translation"}</h4>
                <small>{isEdit ? "The English text cannot be changed. Leave a language empty to show the default text." : "The English text must be the same as the text used on the website."}</small>
              </div>
              <button type="button" className="am-close" aria-label="Close" onClick={close}><RxCross2 /></button>
            </div>
            <div className="am-body">
              <Form.Group className="mb-3">
                <Form.Label>English{!isEdit && <span className="text-danger"> *</span>}</Form.Label>
                <Form.Control as="textarea" rows={2} maxLength={MAX_LENGTH} value={form.english} onChange={set("english")} readOnly={isEdit} className={isEdit ? "st-locked" : ""} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Persian</Form.Label>
                <Form.Control as="textarea" rows={3} dir="rtl" maxLength={MAX_LENGTH} className="st-rtl" value={form.persian} onChange={set("persian")} />
              </Form.Group>
              <Form.Group>
                <Form.Label>Arabic</Form.Label>
                <Form.Control as="textarea" rows={3} dir="rtl" maxLength={MAX_LENGTH} className="st-rtl" value={form.arabic} onChange={set("arabic")} />
              </Form.Group>
            </div>
            <div className="am-foot">
              <Button variant="light" type="button" onClick={close}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={adding || updating}>{isEdit ? "Save changes" : "Add"}</Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
