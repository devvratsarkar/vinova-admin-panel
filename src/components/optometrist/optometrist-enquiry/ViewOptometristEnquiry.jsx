import React, { useState } from 'react'
import { IoCopyOutline, IoCheckmarkOutline } from 'react-icons/io5'
import { Col, Row } from 'react-bootstrap'
import { ListFilters, ListTable, boundFilters, indexColumn, useListFilters } from '../../common/ListFilters'
import { useParams } from 'react-router-dom'
import { State } from 'country-state-city'
import moment from 'moment'
import PageHeader from '../../../layouts/layoutcomponents/pageheader'
import Loader from '../../../layouts/layoutcomponents/loader'
import Error from '../../../layouts/layoutcomponents/Error'
import '../../inventory-with-variant/inventory.css'
import './OptometristEnquiryView.css'
import { useGetSingleOptometristQuery } from '../../../redux/features/optometristEnquiryAPIEndPoint'

const STATUS_LABELS = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' }
const STATUS_TONE = { approved: 'success', pending: 'warning', rejected: 'danger' }

const text = (value) => (value === 0 || value ? String(value) : '—')
const titleCase = (value) => String(value).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const yesNo = (value) => (value ? 'Yes' : 'No')
const money = (value) => (value != null ? Number(value).toLocaleString() : '—')
const date = (value) => {
    if (!value) return '—'
    const parsed = moment(value)
    return parsed.isValid() ? parsed.format('DD MMM YYYY [at] hh:mm A') : value
}

function CopyReferral({ code }) {
    const [copied, setCopied] = useState(false)
    const handleCopy = () => {
        navigator.clipboard.writeText(code).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        })
    }
    return (
        <span className="oe-ref">
            Referral: {code}
            <button type="button" onClick={handleCopy} title="Copy referral code" style={{ color: copied ? '#16a34a' : undefined }}>
                {copied ? <IoCheckmarkOutline size={14} /> : <IoCopyOutline size={14} />}
            </button>
        </span>
    )
}

function Card({ title, items, children }) {
    const rows = (items || []).filter((i) => i && i.value !== undefined)
    return (
        <section className="inv-card mb-0">
            <div className="inv-card-head"><h5>{title}</h5></div>
            <div className="inv-card-body">
                {children}
                {rows.length > 0 && (
                    <dl className="oe-facts">
                        {rows.map((row) => (
                            <div key={row.label}>
                                <dt>{row.label}</dt>
                                <dd>{row.value === null || row.value === '' ? '—' : row.value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </section>
    )
}

export default function ViewOptometristEnquiry() {
    const { id } = useParams()
    const [tab, setTab] = useState('overview')
    const txnList = useListFilters([])
    const txnPage = txnList.currentPage
    const txnPageSize = txnList.pageSize

    const { data, isLoading, isError, error } = useGetSingleOptometristQuery({
        id,
        ...txnList.query,
    })
    const item = data?.data || {}
    const plan = item.plan || {}
    const commission = item.updated_commission_percentage || {}
    const transactions = Array.isArray(item.transactions) ? item.transactions : []
    const wallet = item.wallet || {}
    const appointments = item.appointments || {}
    const earnings = item.earnings || {}
    const expenses = item.expenses || {}
    const withdrawals = item.withdrawals || {}
    const stateName = State.getStateByCodeAndCountry(item.state_code, item.country_code || 'IR')?.name || item.state
    const fee = (field) => (commission.is_updated ? commission[field] : plan[field])

    const txnRows = transactions.slice((txnPage - 1) * txnPageSize, txnPage * txnPageSize)

    const TRANSACTION_COLUMNS = [
        indexColumn(txnPage, txnPageSize),
        { id: 'plan', label: 'Plan', render: (r) => r?.plan_name || r?.plan?.name || '—', width: 140 },
        { id: 'plan_type', label: 'Plan type', render: (r) => r?.plan_type || '—', width: 120 },
        { id: 'amount', label: 'Amount', render: (r) => r?.amount?.toLocaleString() ?? '—', width: 120 },
        { id: 'currency', label: 'Currency', render: (r) => r?.currency_code || '—', width: 100 },
        { id: 'method', label: 'Payment method', render: (r) => r?.payment_method || '—', width: 150 },
        { id: 'status', label: 'Status', render: (r) => r?.status || '—', width: 120 },
        { id: 'source', label: 'Source', render: (r) => r?.source || '—', width: 110 },
        { id: 'purchased_by', label: 'Purchased by', render: (r) => r?.purchased_by || '—', width: 130 },
        { id: 'transaction_id', label: 'Transaction ID', render: (r) => r?.transaction_id || '—', width: 220 },
        { id: 'description', label: 'Description', render: (r) => r?.description || '—', width: 280 },
        { id: 'createdAt', label: 'Created at', render: (r) => r?.createdAt || '—', width: 180 },
    ]

    if (isLoading) return <Loader />
    if (isError) return <Error error_mes={error} />
    if (!item._id) return <p className="p-4">Optometrist not found</p>

    const statusKey = item.optometrist_status || 'pending'
    const statusLabel = STATUS_LABELS[statusKey] || titleCase(statusKey)
    const features = plan.features ? plan.features.split('\n').filter(Boolean) : []
    const walletAmount = (value) => `${money(value)} ${wallet.currency || ''}`.trim()
    const countAmount = (count, amount) => `${text(count)} (${money(amount)})`

    const badges = [{ label: statusLabel, tone: STATUS_TONE[statusKey] || 'neutral' }]
    if (item.selected_working_rule) {
        badges.push({ label: titleCase(item.selected_working_rule), tone: 'accent' })
    }
    if (item.payment_status) {
        badges.push({
            label: `Payment ${titleCase(item.payment_status)}`,
            tone: item.payment_status === 'completed' ? 'success' : 'warning',
        })
    }

    const initial = String(item.name || item.store_name || 'O').trim().charAt(0).toUpperCase()
    const location = [stateName, item.country].filter(Boolean).join(', ')

    const TABS = [
        ['overview', 'Overview'],
        ['activity', 'Appointments & Earnings'],
        ['transactions', `Transactions (${transactions.length})`],
    ]

    return (
        <>
            <Row>
                <Col>
                    <PageHeader
                        titles="Optometrist Enquiry"
                        active="View Optometrist Enquiry"
                        items={['Home', 'Optometrist Enquiry List']}
                        links={['/dashboard', '/optometrist/enquiry']}
                    />
                </Col>
            </Row>

            <div className="oe-hero">
                <div className="oe-avatar">
                    {item.profile_pic
                        ? <img src={item.profile_pic} alt={item.name} onError={(e) => { e.currentTarget.style.display = 'none' }} />
                        : initial}
                </div>
                <div className="oe-hero-main">
                    <h3>{text(item.name)}</h3>
                    <div className="oe-badges">
                        {badges.map((b) => <span key={b.label} className={`oe-badge ${b.tone}`}>{b.label}</span>)}
                    </div>
                    <div className="oe-sub">
                        <b>{text(item.store_name)}</b>{location ? ` · ${location}` : ''}
                        {item.phone_number ? ` · ${item.phone_number}` : ''}
                        {item.email ? ` · ${item.email}` : ''}
                    </div>
                </div>
                {item.optometrist_referral_code && <CopyReferral code={item.optometrist_referral_code} />}
            </div>

            <div className="inv-stats">
                <div className="inv-stat"><span>Customers</span><strong>{text(item.total_customers)}</strong></div>
                <div className="inv-stat"><span>Prescriptions</span><strong>{text(item.total_prescriptions)}</strong></div>
                <div className="inv-stat"><span>Appointments</span><strong>{text(appointments.total)}</strong></div>
                <div className="inv-stat"><span>Total earnings</span><strong>{money(earnings.total)}</strong></div>
                <div className="inv-stat"><span>Wallet balance</span><strong>{walletAmount(wallet.balance)}</strong></div>
            </div>

            <div className="oe-tabs">
                {TABS.map(([key, label]) => (
                    <button key={key} type="button" className={`oe-tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
                ))}
            </div>

            {tab === 'overview' && (
                <div className="oe-grid">
                    <Card title="Basic info" items={[
                        { label: 'Name', value: item.name },
                        { label: 'Phone', value: item.phone_number },
                        { label: 'Email', value: item.email },
                        { label: 'Store name', value: item.store_name },
                        { label: 'Gender', value: item.gender ? titleCase(item.gender) : null },
                        { label: 'Date of birth', value: item.dob },
                        { label: 'Designation', value: item.designation },
                        { label: 'Qualification', value: item.qualification },
                        { label: 'Experience', value: item.experience ? `${item.experience} years` : null },
                        ...(item.specialty?.length > 0 ? [{ label: 'Specialty', value: item.specialty.join(', ') }] : []),
                        ...(item.spoken_lang?.length > 0 ? [{ label: 'Languages', value: item.spoken_lang.join(', ') }] : []),
                    ]}>
                        {item.about && <p className="text-muted" style={{ whiteSpace: 'pre-wrap' }}>{item.about}</p>}
                    </Card>
                    <div className="d-grid gap-3">
                        <Card title="Account & verification" items={[
                            { label: 'Status', value: statusLabel },
                            { label: 'Active', value: yesNo(item.status) },
                            { label: 'Verified', value: yesNo(item.is_verified) },
                            { label: 'Working rule', value: item.selected_working_rule ? titleCase(item.selected_working_rule) : null },
                            { label: 'Created at', value: date(item.createdAt) },
                            { label: 'Updated at', value: date(item.updatedAt) },
                        ]} />
                        <Card title="Location" items={[
                            { label: 'Country', value: item.country },
                            { label: 'State', value: stateName },
                            { label: 'Address', value: item.address },
                            { label: 'Latitude', value: item.lat },
                            { label: 'Longitude', value: item.lng },
                        ]} />
                    </div>
                    <Card title="Plan" items={[
                        { label: 'Plan name', value: plan.name },
                        { label: 'Plan type', value: item.plan_type },
                        { label: 'Monthly price', value: plan.monthly_price },
                        { label: 'Yearly price', value: plan.yearly_price },
                        { label: 'Free plan', value: yesNo(plan.is_free) },
                        { label: 'Plan status', value: plan.status ? 'Active' : 'Inactive' },
                        { label: 'Started at', value: date(item.plan_started_at) },
                        { label: 'Expires at', value: date(item.plan_expires_at) },
                        ...(plan.description ? [{ label: 'Description', value: plan.description }] : []),
                        ...(features.length > 0 ? [{ label: 'Features', value: <ul className="oe-features">{features.map((f, i) => <li key={i}>{f}</li>)}</ul> }] : []),
                    ]} />
                    <Card title="Commission" items={[
                        { label: 'Platform fee %', value: fee('platform_fee_percentage') },
                        { label: 'Give %', value: fee('customer_commission_percentage') },
                        { label: 'Take %', value: fee('optometrist_commission_percentage') },
                    ]} />
                </div>
            )}

            {tab === 'activity' && (
                <div className="oe-grid">
                    <Card title="Wallet" items={[
                        { label: 'Balance', value: walletAmount(wallet.balance) },
                        { label: 'Available balance', value: walletAmount(wallet.available_balance) },
                        { label: 'Appointment balance', value: walletAmount(wallet.appointment_balance) },
                        { label: 'Referral balance', value: walletAmount(wallet.referral_balance) },
                        { label: 'Pending withdrawal', value: walletAmount(wallet.pending_withdrawal) },
                    ]} />
                    <Card title="Earnings" items={[
                        { label: 'Total', value: money(earnings.total) },
                        { label: 'Appointment', value: money(earnings.appointment) },
                        { label: 'Referral', value: money(earnings.referral) },
                    ]} />
                    <Card title="Appointments" items={[
                        { label: 'Total', value: text(appointments.total) },
                        { label: 'Pending', value: text(appointments.pending) },
                        { label: 'Accepted', value: text(appointments.accepted) },
                        { label: 'Completed', value: text(appointments.completed) },
                        { label: 'Rejected', value: text(appointments.rejected) },
                        { label: 'Cancelled', value: text(appointments.cancelled) },
                        { label: 'Online', value: text(appointments.online) },
                        { label: 'In-person', value: text(appointments.in_person) },
                    ]} />
                    <Card title="Appointment payments" items={[
                        { label: 'Paid count', value: text(appointments.paid_count) },
                        { label: 'Paid amount', value: money(appointments.paid_amount) },
                        { label: 'Refund pending', value: countAmount(appointments.refund_pending_count, appointments.refund_pending_amount) },
                        { label: 'Refunded', value: countAmount(appointments.refunded_count, appointments.refunded_amount) },
                    ]} />
                    <Card title="Withdrawals" items={[
                        { label: 'Total requests', value: text(withdrawals.total_requests) },
                        { label: 'Pending', value: countAmount(withdrawals.pending?.count, withdrawals.pending?.amount) },
                        { label: 'Completed', value: countAmount(withdrawals.completed?.count, withdrawals.completed?.amount) },
                        { label: 'Rejected', value: countAmount(withdrawals.rejected?.count, withdrawals.rejected?.amount) },
                    ]} />
                </div>
            )}

            {tab === 'transactions' && (
                <section className="inv-card">
                    <div className="inv-card-head"><h5>Transactions</h5></div>
                    <div className="data_table e-table">
                        <ListFilters {...boundFilters(txnList, { placeholder: 'Plan, method, or transaction ID' })} />
                        <ListTable
                            columns={TRANSACTION_COLUMNS}
                            rows={txnRows}
                            total={transactions.length}
                            page={txnPage}
                            pageSize={txnPageSize}
                            onPagination={txnList.onPaginationModelChange}
                            emptyLabel="No transactions found"
                            getRowHeight={() => 'auto'}
                        />
                    </div>
                </section>
            )}
        </>
    )
}
