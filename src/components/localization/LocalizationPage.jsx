import React, { useMemo, useState } from "react";
import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import { RxCross2 } from "react-icons/rx";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import MuiDataTable from "../common/MuiDataTable";
import { usePermissions } from "../../commondata/usePermissions";
import {
  useAddNewLanguageMutation,
  useGetAllTranslationDataQuery,
} from "../../redux/features/localizationAPIEndPoint";
import "../orders/OrderDetails.css";
import "../affiliate/AffiliateModal.css";
import "./Localization.css";

const LANGS = [
  { key: "persian", label: "Persian", path: "/localization/fa", rtl: true },
  { key: "arabic", label: "Arabic", path: "/localization/ar", rtl: true },
  { key: "english", label: "English", path: "/localization/en", rtl: false },
];

const ok = (res) => [200, 201].includes(res?.data?.http_status_code);
const emptyRow = () => ({ english: "", value: "" });

/** One screen for every language: `langKey` is persian | arabic | english. */
export default function LocalizationPage({ langKey }) {
  const lang = LANGS.find((l) => l.key === langKey);
  const { role } = usePermissions();
  // every role reads the list of its language (without ?lang= the server returns the whole document and the list stays empty)
  const withLang = (l) => l;

  const q = {
    persian: useGetAllTranslationDataQuery(withLang("persian")),
    arabic: useGetAllTranslationDataQuery(withLang("arabic")),
    english: useGetAllTranslationDataQuery(withLang("english")),
  };
  const current = q[langKey];
  const allData = current.data?.data?.[0] || {};
  const [addNewLanguage, { isLoading: saving }] = useAddNewLanguageMutation();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [addRows, setAddRows] = useState([emptyRow()]);
  const [edit, setEdit] = useState(null); // { oldKey, english, value }

  const allKeys = useMemo(() => {
    const keys = new Set();
    Object.values(q).forEach((x) => Object.keys(x.data?.data?.[0] || {}).forEach((key) => keys.add(key)));
    return [...keys];
  }, [q.persian.data, q.arabic.data, q.english.data]);

  const rows = useMemo(
    () => allKeys.map((key, index) => ({ id: index, english: key, value: allData[key] ?? "" })),
    [allKeys, allData]
  );
  const missing = rows.filter((r) => !String(r.value).trim()).length;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "missing" && String(r.value).trim()) return false;
      if (filter === "done" && !String(r.value).trim()) return false;
      return !term || r.english.toLowerCase().includes(term) || String(r.value).toLowerCase().includes(term);
    });
  }, [rows, search, filter]);

  const refetchAll = () => Object.values(q).forEach((x) => x.refetch());
  const textsOf = (key) => q[key].data?.data?.[0] || {};

  const saveNew = async (e) => {
    e.preventDefault();
    const entries = addRows.filter((r) => r.english.trim());
    if (!entries.length || entries.some((r) => !r.value.trim())) {
      toast.error("Enter the English text and its translation in every row");
      return;
    }
    const keys = entries.map((r) => r.english.trim());
    if (new Set(keys).size !== keys.length) {
      toast.error("The same English text is entered twice");
      return;
    }
    const taken = keys.find((k) => Object.prototype.hasOwnProperty.call(textsOf(langKey), k));
    if (taken) {
      toast.error(`"${taken}" already exists, edit it from the list`);
      return;
    }
    // new keys start empty in the other languages; a key another language already has keeps its text
    const payload = {};
    LANGS.forEach((l) => {
      payload[l.key] = [Object.fromEntries(entries.map((r) => {
        const key = r.english.trim();
        if (l.key === langKey) return [key, r.value];
        return [key, textsOf(l.key)[key] ?? (l.key === "english" ? key : "")];
      }))];
    });
    const res = await addNewLanguage(payload);
    if (ok(res)) {
      refetchAll();
      setAddOpen(false);
      setAddRows([emptyRow()]);
      toast.success("Translations added");
    } else {
      toast.error(res?.data?.message || "Failed to add translations");
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!edit.english.trim() || !edit.value.trim()) {
      toast.error("Both fields are required");
      return;
    }
    const newKey = edit.english.trim();
    const renamed = edit.oldKey !== newKey;
    if (renamed && Object.prototype.hasOwnProperty.call(textsOf(langKey), newKey)) {
      toast.error(`"${newKey}" already exists`);
      return;
    }
    // the English text is the key of every language: a renamed key moves in all of them, with their own texts
    const payload = {};
    LANGS.forEach((l) => {
      if (l.key === langKey) {
        payload[l.key] = [{ ...(renamed && { [edit.oldKey]: null }), [newKey]: edit.value }];
      } else if (renamed) {
        const old = textsOf(l.key)[edit.oldKey];
        payload[l.key] = [{ [edit.oldKey]: null, [newKey]: l.key === "english" && (!old || old === edit.oldKey) ? newKey : old ?? "" }];
      }
    });
    const res = await addNewLanguage(payload);
    if (ok(res)) {
      refetchAll();
      setEdit(null);
      toast.success("Translation updated");
    } else {
      toast.error(res?.data?.message || "Failed to save changes");
    }
  };

  const columns = useMemo(() => [
    { id: "index", label: "#", width: 64, sortable: false, filterable: false, render: (_r, i) => i + 1 },
    { id: "english", label: "English text", minWidth: 240, flex: 1, render: (r) => <b>{r.english}</b> },
    {
      id: "value",
      label: `${lang.label} translation`,
      minWidth: 260,
      flex: 1,
      render: (r) => (String(r.value).trim()
        ? <span className={lang.rtl ? "loc-rtl cell-ellipsis" : "cell-ellipsis"} title={r.value}>{r.value}</span>
        : <span className="text-muted">—</span>),
    },
    {
      id: "status",
      label: "Status",
      width: 130,
      sortable: false,
      filterable: false,
      render: (r) => (String(r.value).trim()
        ? <span className="loc-pill ok">Translated</span>
        : <span className="loc-pill warn">Missing</span>),
    },
    {
      id: "action",
      label: "Action",
      width: 130,
      align: "center",
      sortable: false,
      filterable: false,
      render: (r) => (
        <div className="action_icon_wrapper d-flex justify-content-center">
          <Button type="button" className="btn btn-icon btn-primary" variant="" title="Edit" onClick={() => setEdit({ oldKey: r.english, english: r.english, value: r.value })}>
            <i className="fe fe-edit"></i>
          </Button>
        </div>
      ),
    },
  ], [lang]);

  return (
    <>
      {(current.isLoading || saving) && <Loader />}
      <PageHeader titles="Localization" active={lang.label} items={["Home"]} links={["/dashboard"]} />

      <div className="loc-langs">
        {LANGS.map((l) => (
          <NavLink key={l.key} to={l.path} className={`loc-lang ${l.key === langKey ? "active" : ""}`}>{l.label}</NavLink>
        ))}
      </div>

      <div className="loc-stats">
        <div className="loc-stat"><span>Total texts</span><strong>{rows.length}</strong></div>
        <div className="loc-stat ok"><span>Translated</span><strong>{rows.length - missing}</strong></div>
        <div className={`loc-stat ${missing ? "warn" : ""}`}><span>Missing</span><strong>{missing}</strong></div>
      </div>

      <Row>
        <Col>
          <Card>
            <Card.Body className="data_table px-0">
              <div className="loc-bar">
                <Form.Control placeholder="Search English or translated text" value={search} onChange={(e) => setSearch(e.target.value)} />
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <div className="loc-filters">
                    {[["all", "All"], ["missing", "Missing"], ["done", "Translated"]].map(([k, label]) => (
                      <button key={k} type="button" className={`loc-chip ${filter === k ? "active" : ""}`} onClick={() => setFilter(k)}>{label}</button>
                    ))}
                  </div>
                  <Button variant="primary" onClick={() => setAddOpen(true)}><i className="fe fe-plus me-1"></i>Add translations</Button>
                </div>
              </div>
              <div className="e-table pb-4 mt-3">
                <MuiDataTable
                  columns={columns}
                  data={filtered}
                  compact={false}
                  emptyLabel="No translations found"
                  getRowKey={(r) => r.id}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* add */}
      <Modal show={addOpen} onHide={() => setAddOpen(false)} centered size="lg" className="am">
        <Form onSubmit={saveNew}>
          <div className="am-head">
            <div><h4>Add translations</h4><small>{lang.label} text for new English keys. Other languages stay empty until you fill them.</small></div>
            <button type="button" className="am-close" aria-label="Close" onClick={() => setAddOpen(false)}><RxCross2 /></button>
          </div>
          <div className="am-body">
            {addRows.map((row, i) => (
              <div className="loc-row" key={i}>
                <Form.Control placeholder="English text" value={row.english} onChange={(e) => setAddRows(addRows.map((r, j) => (j === i ? { ...r, english: e.target.value } : r)))} />
                <Form.Control placeholder={`${lang.label} translation`} className={lang.rtl ? "loc-rtl" : ""} value={row.value} onChange={(e) => setAddRows(addRows.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))} />
                <Button type="button" variant="light" disabled={addRows.length === 1} onClick={() => setAddRows(addRows.filter((_, j) => j !== i))} title="Remove row"><i className="fe fe-trash-2"></i></Button>
              </div>
            ))}
            <Button type="button" variant="link" className="p-0 fw-semibold text-decoration-none" onClick={() => setAddRows([...addRows, emptyRow()])}>+ Add another row</Button>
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
              <div><h4>Edit translation</h4><small>{lang.label}</small></div>
              <button type="button" className="am-close" aria-label="Close" onClick={() => setEdit(null)}><RxCross2 /></button>
            </div>
            <div className="am-body">
              <Form.Group className="mb-3">
                <Form.Label>English text</Form.Label>
                <Form.Control value={edit.english} onChange={(e) => setEdit({ ...edit, english: e.target.value })} />
              </Form.Group>
              <Form.Group>
                <Form.Label>{lang.label} translation</Form.Label>
                <Form.Control as="textarea" rows={3} className={lang.rtl ? "loc-rtl" : ""} value={edit.value} onChange={(e) => setEdit({ ...edit, value: e.target.value })} />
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
