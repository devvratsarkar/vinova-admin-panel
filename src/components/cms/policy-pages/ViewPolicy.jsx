import React from 'react'
import { Col, Row } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../../../layouts/layoutcomponents/pageheader'
import Loader from '../../../layouts/layoutcomponents/loader'
import Error from '../../../layouts/layoutcomponents/Error'
import { usePermissions } from '../../../commondata/usePermissions'
import { useGetPolicyQuery } from '../../../redux/features/policyAPIEndPoint'
import '../../inventory-with-variant/inventory.css'
import '../../blogs/BlogForm.css'
import '../../optometrist/optometrist-enquiry/OptometristEnquiryView.css'

const POLICY_TYPES = {
    "terms-conditions": "Terms And Condition",
    "privacy-policy": "Privacy Policy",
    "cancelation-policy": "Cancelation Policy",
    "refund-return": "Refund Return Policy",
    "vendor-policy": "Vendor Policy",
    "affiliate-terms-and-condition": "Affiliate Terms And Condition",
}

export default function ViewPolicy() {
    const { id } = useParams()
    const { can } = usePermissions()
    const { data, isLoading, isError, error } = useGetPolicyQuery(id)
    const raw = data?.data
    const policy = (Array.isArray(raw) ? raw[0] : raw) || {}

    if (isLoading) return <Loader />
    if (isError) return <Error error_mes={error} />

    const active = String(policy.status ?? true) === "true"
    const seo = [
        ['Meta title', policy.meta_title],
        ['Meta description', policy.meta_description],
        ['Meta keywords', policy.meta_keywords],
        ['OG tags', policy.og_tag],
        ['Schema markups', policy.schema_markup],
    ]

    return (
        <>
            <Row className="justify-content-between">
                <Col>
                    <PageHeader titles="Policy Pages" active="View Policy" items={["Home", "Policy Page List"]} links={["/dashboard", "/all-policies"]} />
                </Col>
            </Row>

            <div className="inv-hero">
                <div>
                    <h4>{policy.title || "Policy"}{data?.data && <span className={`inv-pill ${active ? 'ok' : 'bad'}`}>{active ? 'Active' : 'Inactive'}</span>}</h4>
                    <small>{POLICY_TYPES[policy.type] || policy.type || ''}</small>
                </div>
                <div className="inv-hero-actions">
                    <Link to="/all-policies" className="btn btn-light">Back</Link>
                    {can("Policy", "edit") && <Link to={`/edit-policy/${id}`} className="btn btn-primary"><i className="fe fe-edit me-1"></i>Edit policy</Link>}
                </div>
            </div>

            {policy.banner && (
                <section className="bf-card">
                    <div className="bf-card-head"><h5>Banner</h5></div>
                    <div className="bf-card-body"><img src={policy.banner} alt="Banner" style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 12 }} onError={(e) => { e.currentTarget.style.display = 'none' }} /></div>
                </section>
            )}

            <section className="bf-card">
                <div className="bf-card-head"><h5>Content</h5></div>
                <div className="bf-card-body">
                    {policy.content ? <div className="rich-text" dangerouslySetInnerHTML={{ __html: policy.content }} /> : <span className="text-muted">No content added.</span>}
                </div>
            </section>

            <section className="bf-card">
                <div className="bf-card-head"><h5>SEO details</h5></div>
                <div className="bf-card-body">
                    <dl className="oe-facts">
                        {seo.map(([label, value]) => (
                            <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>
                        ))}
                    </dl>
                </div>
            </section>
        </>
    )
}
