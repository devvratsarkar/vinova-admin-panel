import React, { useMemo, useState } from "react";
import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import { RxCross2 } from "react-icons/rx";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import { ListTable, indexColumn, useListFilters } from "../common/ListFilters";
import {
  useAddSiteTextMutation,
  useEditSiteTextMutation,
  useGetSiteTextsQuery,
} from "../../redux/features/localizationAPIEndPoint";
import "../orders/OrderDetails.css";
import "../affiliate/AffiliateModal.css";
import "./Localization.css";

const LANGS = [
  { key: "persian", label: "Persian", path: "/localization/fa" },
  { key: "arabic", label: "Arabic", path: "/localization/ar" },
];

const ok = (res) => [200, 201].includes(res?.data?.http_status_code);
const blank = { english: "", persian: "", arabic: "" };

/** Website Translations: the Persian or Arabic list. English is the key of every text and cannot be changed. */
export default function LocalizationPage({ langKey }) {
  const lang = LANGS.find((l) => l.key === langKey);
  // filters.missing = "" (all) or the language whose empty translations are listed
  const list = useListFilters(["missing"]);
  const filter = list.filters.missing ? "missing" : "all";
  const query = list.query;
  const { data, isLoading, isFetching, refetch } = useGetSiteTextsQuery(query);
  const [addSiteText, { isLoading: adding }] = useAddSiteTextMutation();
  const [editSiteText, { isLoading: saving }] = useEditSiteTextMutation();

  const items = data?.data?.items || [];
  const total = data?.data?.total || 0;

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [edit, setEdit] = useState(null); // { id, english, persian, arabic }

  const saveNew = async (e) => {
    e.preventDefault();
    if (!form.english.trim()) return toast.error("Enter the English text");
    if (!form.persian.trim() && !form.arabic.trim()) return toast.error("Enter the Persian or the Arabic translation");
    const res = await addSiteText(form);
    if (ok(res)) {
      toast.success(res.data.message);
      setAddOpen(false);
      setForm(blank);
      refetch();
    } else {
      toast.error(res?.data?.message || res?.error?.data?.message || "Failed to add the text");
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    const res = await editSiteText({ id: edit.id, persian: edit.persian, arabic: edit.arabic });
    if (ok(res)) {
      toast.success(res.data.message);
      setEdit(null);
      refetch();
    } else {
      toast.error(res?.data?.message || res?.error?.data?.message || "Failed to save changes");
    }
  };

  const columns = useMemo(() => [
    indexColumn(list.currentPage, list.pageSize),
    { id: "english", label: "English text", minWidth: 240, flex: 1, render: (r) => <b>{r.english}</b> },
    {
      id: "value",
      label: `${lang.label} translation`,
      minWidth: 260,
      flex: 1,
      render: (r) => (String(r[langKey] || "").trim()
        ? <span className="loc-rtl cell-ellipsis" title={r[langKey]}>{r[langKey]}</span>
        : <span className="text-muted">—</span>),
    },
    {
      id: "status",
      label: "Status",
      width: 130,
      sortable: false,
      filterable: false,
      render: (r) => (String(r[langKey] || "").trim()
        ? <span className="loc-pill ok">Translated</span>
        : <span className="loc-pill warn">Missing</span>),
    },
    {
      id: "action",
      label: "Action",
      width: 110,
      align: "center",
      sortable: false,
      filterable: false,
      render: (r) => (
        <div className="action_icon_wrapper d-flex justify-content-center">
          <Button type="button" className="btn btn-icon btn-primary" variant="" title="Edit" onClick={() => setEdit({ id: r.id, english: r.english, persian: r.persian, arabic: r.arabic })}>
            <i className="fe fe-edit"></i>
          </Button>
        </div>
      ),
    },
  ], [lang, langKey, list.currentPage, list.pageSize]);

  return (
    <>
      {(isLoading || isFetching || adding || saving) && <Loader />}
      <PageHeader titles="Website Translations" active={lang.label} items={["Home"]} links={["/dashboard"]} />

      <div className="loc-langs">
        {LANGS.map((l) => (
          <NavLink key={l.key} to={l.path} className={`loc-lang ${l.key === langKey ? "active" : ""}`}>{l.label}</NavLink>
        ))}
      </div>

      <Row>
        <Col>
          <Card>
            <Card.Body className="data_table px-0">
              <div className="loc-bar">
                <Form.Control placeholder="Search English or translated text" value={list.searchTerm} onChange={(e) => list.setSearchTerm(e.target.value)} />
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <div className="loc-filters">
                    {[["all", "All"], ["missing", "Missing"]].map(([k, label]) => (
                      <button key={k} type="button" className={`loc-chip ${filter === k ? "active" : ""}`} onClick={() => list.setFilter("missing", k === "missing" ? langKey : "")}>{label}</button>
                    ))}
                  </div>
                  <span className="text-muted small">{total} texts</span>
                  <Button variant="primary" onClick={() => setAddOpen(true)}><i className="fe fe-plus me-1"></i>Add text</Button>
                </div>
              </div>
              <div className="e-table pb-4 mt-3">
                <ListTable columns={columns} rows={items} total={total} page={list.currentPage} pageSize={list.pageSize} onPagination={list.onPaginationModelChange} emptyLabel="No texts found" getRowKey={(r) => r.id} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* add */}
      <Modal show={addOpen} onHide={() => setAddOpen(false)} centered className="am">
        <Form onSubmit={saveNew}>
          <div className="am-head">
            <div><h4>Add text</h4><small>The English text must be exactly the text used on the website.</small></div>
            <button type="button" className="am-close" aria-label="Close" onClick={() => setAddOpen(false)}><RxCross2 /></button>
          </div>
          <div className="am-body">
            <Form.Group className="mb-3">
              <Form.Label>English text</Form.Label>
              <Form.Control as="textarea" rows={2} maxLength={1000} value={form.english} onChange={(e) => setForm({ ...form, english: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Persian translation</Form.Label>
              <Form.Control as="textarea" rows={2} dir="rtl" className="loc-rtl" value={form.persian} onChange={(e) => setForm({ ...form, persian: e.target.value })} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Arabic translation</Form.Label>
              <Form.Control as="textarea" rows={2} dir="rtl" className="loc-rtl" value={form.arabic} onChange={(e) => setForm({ ...form, arabic: e.target.value })} />
            </Form.Group>
          </div>
          <div className="am-foot">
            <Button variant="light" type="button" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save</Button>
          </div>
        </Form>
      </Modal>

      {/* edit */}
      <Modal show={Boolean(edit)} onHide={() => setEdit(null)} centered className="am">
        {edit && (
          <Form onSubmit={saveEdit}>
            <div className="am-head">
              <div><h4>Edit translation</h4><small>Leave a box empty to show the default text on the website.</small></div>
              <button type="button" className="am-close" aria-label="Close" onClick={() => setEdit(null)}><RxCross2 /></button>
            </div>
            <div className="am-body">
              <Form.Group className="mb-3">
                <Form.Label>English text</Form.Label>
                <Form.Control as="textarea" rows={2} value={edit.english} readOnly disabled />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Persian translation</Form.Label>
                <Form.Control as="textarea" rows={3} dir="rtl" className="loc-rtl" value={edit.persian} onChange={(e) => setEdit({ ...edit, persian: e.target.value })} />
              </Form.Group>
              <Form.Group>
                <Form.Label>Arabic translation</Form.Label>
                <Form.Control as="textarea" rows={3} dir="rtl" className="loc-rtl" value={edit.arabic} onChange={(e) => setEdit({ ...edit, arabic: e.target.value })} />
              </Form.Group>
            </div>
            <div className="am-foot">
              <Button variant="light" type="button" onClick={() => setEdit(null)}>Cancel</Button>
              <Button variant="primary" type="submit">Save changes</Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
