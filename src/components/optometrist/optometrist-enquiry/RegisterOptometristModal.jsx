import React from 'react'
import { Button, Col, Form, InputGroup, Modal, Row } from 'react-bootstrap'
import { useFormik } from 'formik'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Country } from 'country-state-city'
import { closeModal } from '../../../redux/slices/allModalSlice'
import { RegisterOptometristValidation } from '../../../commondata/formvalidations'
import Loader from '../../../layouts/layoutcomponents/loader'
import { useGetAllMembershipPlansQuery } from '../../../redux/features/membershipPlanAPIEndPoint'
import { useRegisterOptometristMutation } from '../../../redux/features/optometristEnquiryAPIEndPoint'
import { cleanLocalPhone, fullPhone, marketCountry, toPersianDigits } from '../../../utils/marketCountry'

const countries = Country.getAllCountries()

export default function RegisterOptometristModal() {
    const { isOpen } = useSelector((state) => state.allCommonModal)
    const dispatch = useDispatch()
    const { data: plansRes } = useGetAllMembershipPlansQuery()
    const plans = plansRes?.data || []
    const [registerOptometrist, { isLoading }] = useRegisterOptometristMutation()
    // country, phone code, currency and states follow the market selected in the header
    const selectedCountry = useSelector((state) => state.auth.country)
    const market = marketCountry(selectedCountry)
    const states = market.states

    const { values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue } = useFormik({
        initialValues: {
            name: '',
            email: '',
            phone_number: '',
            store_name: '',
            country: market.code,
            state: '',
            address: '',
            lat: '',
            lng: '',
            password: '',
            password_confirmation: '',
            plan: '',
            plan_type: '',
            payment_method: '',
        },
        validationSchema: RegisterOptometristValidation,
        onSubmit: async (vals) => {
            const { password_confirmation, phone_number, ...formData } = vals
            const selectedState = states.find((s) => s.isoCode === vals.state)
            const res = await registerOptometrist({
                ...formData,
                country: market.name,
                country_code: market.code,
                currency_code: market.currency,
                phone_number: fullPhone(phone_number, market),
                state: selectedState?.name || vals.state,
                state_code: selectedState?.isoCode || vals.state,
                lat: vals.lat === '' || vals.lat === null || vals.lat === undefined ? undefined : Number(vals.lat),
                lng: vals.lng === '' || vals.lng === null || vals.lng === undefined ? undefined : Number(vals.lng),
            })
            if (res?.data?.http_status_code === 200 || res?.data?.http_status_code === 201) {
                toast.success(res.data.message)
                dispatch(closeModal())
            }
        },
    })

    const handlePhoneChange = (e) => {
        setFieldValue('phone_number', cleanLocalPhone(e.target.value, market))
    }

    return (
        <Modal show={isOpen} onHide={() => dispatch(closeModal())} centered scrollable>
            {isLoading && <Loader />}
            <Modal.Header className="justify-content-center mx-2">
                <Modal.Title as="h4" className="fw-semibold lh-1 my-auto text-center">Register Optometrist</Modal.Title>
            </Modal.Header>
            <Button onClick={() => dispatch(closeModal())} className="btn-close position-absolute end-0 p-3" variant="">
                <i className="fe fe-x fw-bolder"></i>
            </Button>
            <Modal.Body>
                <Form onSubmit={handleSubmit}>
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
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Country <span className="required_icon">*</span></Form.Label>
                                <Form.Select name="country" value={market.code} disabled>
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
                    <Form.Group className="mb-3">
                        <Form.Label>Payment method <span className="required_icon">*</span></Form.Label>
                        <Form.Select name="payment_method" value={values.payment_method} onChange={handleChange} onBlur={handleBlur}>
                            <option value="">Select</option>
                            <option value="CASH">Cash</option>
                            <option value="ONLINE">Online</option>
                            <option value="CHECK">Check</option>
                            <option value="OTHER">Other</option>
                        </Form.Select>
                        {errors.payment_method && touched.payment_method && <p className="error">{errors.payment_method}</p>}
                    </Form.Group>
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Password <span className="required_icon">*</span></Form.Label>
                                <Form.Control type="password" name="password" value={values.password} onChange={handleChange} onBlur={handleBlur} />
                                {errors.password && touched.password && <p className="error">{errors.password}</p>}
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Confirm password <span className="required_icon">*</span></Form.Label>
                                <Form.Control type="password" name="password_confirmation" value={values.password_confirmation} onChange={handleChange} onBlur={handleBlur} />
                                {errors.password_confirmation && touched.password_confirmation && <p className="error">{errors.password_confirmation}</p>}
                            </Form.Group>
                        </Col>
                    </Row>
                    <div className="d-flex justify-content-end gap-2">
                        <Button variant="light" type="button" onClick={() => dispatch(closeModal())}>Cancel</Button>
                        <Button variant="primary" type="submit">Register</Button>
                    </div>
                </Form>
            </Modal.Body>
        </Modal>
    )
}
