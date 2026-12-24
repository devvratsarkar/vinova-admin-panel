import React, { useEffect, useRef, useState } from 'react'
import { Button, Col, Form, Row } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import moment from 'moment'
import toast from 'react-hot-toast'
import PageHeader from '../../layouts/layoutcomponents/pageheader'
import Loader from '../../layouts/layoutcomponents/loader'
import Error from '../../layouts/layoutcomponents/Error'
import {
    useGetDisputeMessagesQuery,
    useSendDisputeMessageMutation,
    useUpdateDisputeStatusMutation,
} from '../../redux/features/disputeAPIEndPoint'
import './Dispute.css'

const dayLabel = (value) => {
    const day = moment(value)
    if (day.isSame(moment(), 'day')) return 'Today'
    if (day.isSame(moment().subtract(1, 'day'), 'day')) return 'Yesterday'
    return day.format('DD MMM YYYY')
}

export default function ViewDisputeDetails() {
    const { id } = useParams()
    // the conversation refreshes itself, so new customer replies show up without a manual reload
    const { data, isLoading, isError, error } = useGetDisputeMessagesQuery(id, { pollingInterval: 20000 })
    const [updateStatus, { isLoading: updatingStatus }] = useUpdateDisputeStatusMutation()
    const [sendMessage, { isLoading: sending }] = useSendDisputeMessageMutation()
    const [text, setText] = useState('')
    const [closeAfter, setCloseAfter] = useState(false)
    const bottomRef = useRef(null)

    const dispute = data?.data
    const messages = dispute?.disputeMessage ?? []

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: 'end' })
    }, [messages.length, dispute?.id])

    const handleStatusChange = async (status) => {
        const response = await updateStatus({ id: dispute?.id, status })
        if (response?.data?.http_status_code === 200) toast.success('Status updated')
        else toast.error(response?.data?.message || response?.error?.data?.message || 'Failed to update status')
    }

    const handleSend = async (event) => {
        event?.preventDefault()
        const message = text.trim()
        if (!message || sending) return
        const response = await sendMessage({
            disputeId: dispute?.id,
            message,
            ...(closeAfter && { status: 'closed' }),
        })
        if (response?.data?.http_status_code === 200) {
            setText('')
            setCloseAfter(false)
        } else {
            toast.error(response?.data?.message || response?.error?.data?.message || 'Failed to send message')
        }
    }

    if (isLoading) return <Loader />
    if (isError) return <Error error_mes={error} />

    const status = String(dispute?.status || 'open')
    const customer = dispute?.created_by && typeof dispute.created_by === 'object' ? dispute.created_by : {}
    const order = dispute?.orderData
    const isClosed = status === 'closed'

    // original complaint first, then the replies; day separators between different days
    const thread = [
        { key: 'first', side: 'them', first: true, name: customer?.name || 'Customer', text: dispute?.message, at: dispute?.createdAt },
        ...messages.map((m) => ({
            key: m._id,
            side: m.userType === 'admin' ? 'me' : 'them',
            name: m.sender_name,
            text: m.message,
            at: m.createdAt,
        })),
    ]

    return (
        <>
            {updatingStatus && <Loader />}
            <Row className="align-items-center">
                <Col>
                    <PageHeader titles="Dispute" active="View Dispute" items={['Home', 'Dispute List']} links={['/dashboard', '/dispute']} />
                </Col>
            </Row>

            <Row className="dsp">
                <Col xl={8} lg={7} md={12}>
                    <section className="dsp-card dsp-chat">
                        <div className="dsp-card-head">
                            <h3>{customer?.name || customer?.phone_number || 'Customer'} · Order #{dispute?.orderId}</h3>
                            <span className={`dsp-badge dsp-badge--${status}`}>{status}</span>
                        </div>

                        <div className="dsp-chat-body">
                            {thread.map((item, index) => {
                                const showDay = !index || !moment(item.at).isSame(thread[index - 1].at, 'day')
                                return (
                                    <React.Fragment key={item.key}>
                                        {showDay && item.at && <span className="dsp-day">{dayLabel(item.at)}</span>}
                                        <div className={`dsp-msg dsp-msg--${item.side}${item.first ? ' dsp-msg--first' : ''}`}>
                                            <span className="dsp-msg-meta">
                                                {item.name}{item.at ? ` · ${moment(item.at).format('hh:mm A')}` : ''}{item.first ? ' · original complaint' : ''}
                                            </span>
                                            <div className="dsp-bubble">{item.text}</div>
                                        </div>
                                    </React.Fragment>
                                )
                            })}
                            {messages.length === 0 && <div className="dsp-empty">No reply yet — send the first response below.</div>}
                            <div ref={bottomRef} />
                        </div>

                        {isClosed ? (
                            <div className="dsp-closed">
                                This dispute is closed.{' '}
                                <Button variant="link" className="p-0 align-baseline" onClick={() => handleStatusChange('open')}>Reopen to reply</Button>
                            </div>
                        ) : (
                            <Form className="dsp-composer" onSubmit={handleSend}>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    value={text}
                                    placeholder="Type your reply…"
                                    onChange={(e) => setText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) handleSend(e)
                                    }}
                                />
                                <div className="dsp-composer-bar">
                                    <div>
                                        <Form.Check
                                            type="checkbox"
                                            id="close-after"
                                            label="Close dispute after sending"
                                            checked={closeAfter}
                                            onChange={(e) => setCloseAfter(e.target.checked)}
                                        />
                                        <span className="dsp-composer-hint">Enter to send · Shift+Enter for a new line</span>
                                    </div>
                                    <Button type="submit" disabled={!text.trim() || sending}>{sending ? 'Sending…' : 'Send'}</Button>
                                </div>
                            </Form>
                        )}
                    </section>
                </Col>

                <Col xl={4} lg={5} md={12}>
                    <section className="dsp-card">
                        <div className="dsp-card-head"><h3>Status</h3></div>
                        <div className="dsp-card-body">
                            <Form.Select aria-label="Dispute Status" value={status} onChange={(e) => handleStatusChange(e.target.value)}>
                                <option value="open">Open</option>
                                <option value="pending">Pending</option>
                                <option value="closed">Closed</option>
                            </Form.Select>
                            <Link className="btn btn-outline-primary w-100 mt-3" to="/dispute">Back to all disputes</Link>
                        </div>
                    </section>

                    <section className="dsp-card">
                        <div className="dsp-card-head"><h3>Customer</h3></div>
                        <div className="dsp-card-body">
                            <dl className="dsp-facts">
                                <div><dt>Name</dt><dd>{customer?.name || 'N/A'}</dd></div>
                                <div><dt>Email</dt><dd>{customer?.email || 'N/A'}</dd></div>
                                <div><dt>Phone</dt><dd>{customer?.phone_number || 'N/A'}</dd></div>
                            </dl>
                        </div>
                    </section>

                    <section className="dsp-card">
                        <div className="dsp-card-head">
                            <h3>Order #{dispute?.orderId}</h3>
                            {order?.id && <Link className="btn btn-sm btn-primary" to={`/order-detail/${order.id}`}>View order</Link>}
                        </div>
                        <div className="dsp-card-body">
                            <dl className="dsp-facts">
                                <div><dt>Total</dt><dd>{order ? `${order.currency ?? ''} ${order.total_amount ?? ''}` : 'N/A'}</dd></div>
                                <div><dt>Items</dt><dd>{order?.items?.length ?? 'N/A'}</dd></div>
                                <div><dt>Order status</dt><dd className="text-capitalize">{order?.status || 'N/A'}</dd></div>
                                <div><dt>Payment</dt><dd>{order?.payment_status || 'N/A'}</dd></div>
                                <div><dt>Dispute raised</dt><dd>{dispute?.createdAt ? moment(dispute.createdAt).format('DD MMM YYYY, hh:mm A') : 'N/A'}</dd></div>
                            </dl>
                        </div>
                    </section>
                </Col>
            </Row>
        </>
    )
}
