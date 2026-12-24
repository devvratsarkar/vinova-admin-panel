import React from 'react'
import { Button, Modal } from 'react-bootstrap'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import { closeModal } from '../../../redux/slices/allModalSlice'
import DetailView from '../../common/DetailView'

export default function ViewComment() {
    const dispatch = useDispatch()
    const { isOpen, data } = useSelector((state) => state.allCommonModal);

    return (
        <>
            <Modal show={isOpen} size='lg'>
                <Modal.Header className='bg-primary'>
                    <Modal.Title className='mb-0 text-light'>View Blog Comment</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <DetailView
                        compact
                        title={data?.name}
                        facts={[
                            { label: "User Name", value: data?.name },
                            { label: "Email", value: data?.email },
                            { label: "Website", value: data?.website },
                        ]}
                        groups={[{ title: "Comment", wide: true, items: [{ label: "Comment", value: data?.comment }] }]}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button onClick={() => dispatch(closeModal())}>Close</Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}
