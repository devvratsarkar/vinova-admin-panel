import React from 'react'
import { Button, Col, Form, InputGroup, Modal, Row } from 'react-bootstrap'
import { useFormik } from 'formik'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Country } from 'country-state-city'
import { closeModal } from '../../../redux/slices/allModalSlice'
import { EditOptometristEnquiryValidation } from '../../../commondata/formvalidations'
import Loader from '../../../layouts/layoutcomponents/loader'
import { useGetAllMembershipPlansQuery } from '../../../redux/features/membershipPlanAPIEndPoint'
import { useUpdateOptometristMutation } from '../../../redux/features/optometristEnquiryAPIEndPoint'
import { RxCross2 } from 'react-icons/rx'
import '../../affiliate/AffiliateModal.css'
import '../../inventory-with-variant/inventory.css'
import { cleanLocalPhone, fullPhone, localPhone, marketCountry, toPersianDigits } from '../../../utils/marketCountry'

const countries = Country.getAllCountries()

export default function EditOptometristEnquiryModal() {
    const { isOpen, data } = useSelector((state) => state.allCommonModal)
    const dispatch = useDispatch()
    const { data: plansRes } = useGetAllMembershipPlansQuery()
    const plans = plansRes?.data || []
    const [updateOptometrist, { isLoading }] = useUpdateOptometristMutation()
    // country, phone code, currency and states follow the market selected in the header
    const selectedCountry = useSelector((state) => state.auth.country)
    const market = marketCountry(selectedCountry)
    const states = market.states


    const { values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue } = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: data?.name || '',
            email: data?.email || '',
            phone_number: localPhone(data?.phone_number, market),
            plan: data?.plan?._id || '',
            plan_type: data?.plan_type || '',
            store_name: data?.store_name || '',
            country_code: market.code,
            state: data?.state_code || '',
            address: data?.address || '',
            lat: data?.lat ?? '',
            lng: data?.lng ?? '',
        },
        validationSchema: EditOptometristEnquiryValidation,
        onSubmit: async (vals) => {
            const selectedState = states.find((s) => s.isoCode === vals.state)
            const formData = {
                ...vals,
                country: market.name,
                country_code: market.code,
                currency_code: market.currency,
                phone_number: fullPhone(vals.phone_number, market),
                state: selectedState?.name || vals.state,
                state_code: selectedState?.isoCode || vals.state,
                lat: vals.lat === '' || vals.lat === null || vals.lat === undefined ? undefined : Number(vals.lat),
                lng: vals.lng === '' || vals.lng === null || vals.lng === undefined ? undefined : Number(vals.lng),
            }
            const res = await updateOptometrist({ id: data?._id, formData })
            if (res?.data?.http_status_code === 200) {
                toast.success(res.data.message)
                dispatch(closeModal())
            }
        },
    })

    const handlePhoneChange = (e) => {
        setFieldValue('phone_number', cleanLocalPhone(e.target.value, market))
    }

    return (
        <Modal show={isOpen} onHide={() => dispatch(closeModal())} centered size="lg" className="am">
            {isLoading && <Loader />}
            <Form onSubmit={handleSubmit}>
                <div className="am-head">
                    <div>
                        <h4>Edit Optometrist</h4>
                        <small>{data?.name ? `${data.name}${data?.store_name ? ' · ' + data.store_name : ''}` : ''}</small>
                    </div>
                    <button type="button" className="am-close" aria-label="Close" onClick={() => dispatch(closeModal())}><RxCross2 /></button>
                </div>
                <div className="am-body" style={{ maxHeight: '68vh', overflowY: 'auto' }}>
                    <section className="inv-card">
                        <div className="inv-card-head"><h5>Personal details</h5></div>
                        <div className="inv-card-body">
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Name <span className="required_icon">*</span></Form.Label>
                                <Form.Control type="text" name="name" value={values.name} onChange={handleChange} onBlur={handleBlur} />
                                {errors.name && touched.name && <p className="error">{errors.name}</p>}
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Phone number <span className="required_icon">*</span></Form.Label>
                                <InputGroup>
                                    <InputGroup.Text>
                                        <span className="me-1">{market.flag}</span>
                                        +{market.persianDigits ? toPersianDigits(market.dial) : market.dial}
                                    </InputGroup.Text>
                                    <Form.Control
                                        type="tel"
                                        name="phone_number"
                                        inputMode="numeric"
                                        maxLength={market.maxLength}
                                        dir="ltr"
                                        placeholder="Enter phone number"
                                        value={values.phone_number}
                                        onChange={handlePhoneChange}
                                        onBlur={handleBlur}
                                    />
                                </InputGroup>
                                {errors.phone_number && touched.phone_number && <p className="error">{errors.phone_number}</p>}
                            </Form.Group>
                        </Col>
                    </Row>
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Email <span className="required_icon">*</span></Form.Label>
                                <Form.Control type="email" name="email" value={values.email} onChange={handleChange} onBlur={handleBlur} />
                                {errors.email && touched.email && <p className="error">{errors.email}</p>}
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Store name <span className="required_icon">*</span></Form.Label>
                                <Form.Control type="text" name="store_name" value={values.store_name} onChange={handleChange} onBlur={handleBlur} />
                                {errors.store_name && touched.store_name && <p className="error">{errors.store_name}</p>}
                            </Form.Group>
                        </Col>
                    </Row>
                        </div>
                    </section>
                    <section className="inv-card">
                        <div className="inv-card-head"><h5>Location</h5></div>
                        <div className="inv-card-body">
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Country <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="country_code" value={market.code} disabled>
                                    {countries.map((country) => (
                                        <option key={country.isoCode} value={country.isoCode}>{country.name}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>State <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="state" value={values.state} onChange={handleChange} onBlur={handleBlur}>
                                    <option value="">Select</option>
                                    {states.map((state) => (
                                        <option key={state.isoCode} value={state.isoCode}>{state.name}</option>
                                    ))}
                                </Form.Select>
                                {errors.state && touched.state && <p className="error">{errors.state}</p>}
                            </Form.Group>
                        </Col>
                    </Row>
                    <Form.Group className="mb-3">
                        <Form.Label>Address <span className="required_icon">*</span></Form.Label>
                        <Form.Control
                            type="text"
                            name="address"
                            placeholder="Enter address"
                            value={values.address}
                            onChange={handleChange}
                            onBlur={handleBlur}
                        />
                        {errors.address && touched.address && <p className="error">{errors.address}</p>}
                    </Form.Group>
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Latitude</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="any"
                                    name="lat"
                                    placeholder="Enter latitude"
                                    value={values.lat}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                />
                                {errors.lat && touched.lat && <p className="error">{errors.lat}</p>}
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Longitude</Form.Label>
                                <Form.Control
                                    type="number"
                                    step="any"
                                    name="lng"
                                    placeholder="Enter longitude"
                                    value={values.lng}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                />
                                {errors.lng && touched.lng && <p className="error">{errors.lng}</p>}
                            </Form.Group>
                        </Col>
                    </Row>
                        </div>
                    </section>
                    <section className="inv-card mb-0">
                        <div className="inv-card-head"><h5>Membership plan</h5></div>
                        <div className="inv-card-body">
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Plan <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="plan" value={values.plan} onChange={handleChange} onBlur={handleBlur}>
                                    <option value="">Select</option>
                                    {plans.map((plan) => (
                                        <option key={plan._id} value={plan._id}>{plan.name}</option>
                                    ))}
                                </Form.Select>
                                {errors.plan && touched.plan && <p className="error">{errors.plan}</p>}
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Plan type <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="plan_type" value={values.plan_type} onChange={handleChange} onBlur={handleBlur}>
                                    <option value="">Select</option>
                                    <option value="MONTHLY">Monthly</option>
                                    <option value="YEARLY">Yearly</option>
                                </Form.Select>
                                {errors.plan_type && touched.plan_type && <p className="error">{errors.plan_type}</p>}
                            </Form.Group>
                        </Col>
                    </Row>
                        </div>
                    </section>
                </div>
                <div className="am-foot">
                    <Button variant="light" type="button" onClick={() => dispatch(closeModal())}>Cancel</Button>
                    <Button variant="primary" type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save changes'}</Button>
                </div>
            </Form>
        </Modal>
    )
}
