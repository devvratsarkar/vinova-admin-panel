import React from 'react'
import { Button, Modal } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { RxCross2 } from 'react-icons/rx'
import moment from 'moment'
import { closeModal } from '../../../redux/slices/allModalSlice'
import '../../orders/OrderDetails.css'
import '../../affiliate/AffiliateModal.css'

export default function ViewBlogTag() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal)
    const dispatch = useDispatch()
    const close = () => dispatch(closeModal())
    const initial = String(data?.name || '#').trim().charAt(0).toUpperCase()

    return (
        <Modal show={isOpen} onHide={close} centered className="am">
            <div className="am-head">
                <div>
                    <h4>Blog tag</h4>
                    <small>{data?.createdAt ? `Created ${moment(data.createdAt).format('DD MMM YYYY, hh:mm A')}` : ''}</small>
                </div>
                <button type="button" className="am-close" aria-label="Close" onClick={close}><RxCross2 /></button>
            </div>
            <div className="am-body od">
                <section className="od-card mb-0">
                    <div className="od-item" style={{ alignItems: 'center' }}>
                        <div style={{ width: 52, height: 52, borderRadius: 14, background: '#eceffd', color: '#2f3a8f', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 22, flexShrink: 0 }}>{initial}</div>
                        <div className="od-item-info">
                            <div className="od-item-name">{data?.name || 'N/A'}</div>
                            <div className="od-item-meta">{data?.slug ? `/${data.slug}` : 'Blog tag'}</div>
                        </div>
                    </div>
                </section>
            </div>
            <div className="am-foot">
                <Button variant="light" onClick={close}>Close</Button>
            </div>
        </Modal>
    )
}
