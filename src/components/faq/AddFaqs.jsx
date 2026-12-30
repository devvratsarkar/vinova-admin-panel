import React from 'react';
import { Card, Col, Row, Form, Button } from 'react-bootstrap';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import SunEditor from 'suneditor-react';
import { options_for_sunEditor } from '../../commondata/formEditorOptions';
import '../blogs/BlogForm.css';
import useLangTabs from '../../hooks/useLangTabs';
import PageHeader from '../../layouts/layoutcomponents/pageheader';
import toast from 'react-hot-toast';
import Loader from "../../layouts/layoutcomponents/loader"
import { useAddFaqMutation, useGetAllFaqQuery } from '../../redux/features/faqAPIEndPoint';
import { faqValidationSchema } from '../../commondata/formvalidations';
import { useNavigate } from 'react-router-dom';

export default function AddFaqs() {
  const navigate = useNavigate()
  const { activeTab } = useLangTabs();

  const { refetch } = useGetAllFaqQuery()
  const [addFaqs, { isLoading: loadingAddFaq }] = useAddFaqMutation();


  const formik = useFormik({
    initialValues: {
      question: "",
      answer: "",
      status: true
    },
    validationSchema: faqValidationSchema,
    onSubmit: async (values) => {
      try {
        const resp = await addFaqs(values)
        if (resp?.data?.http_status_code === 201) {
          refetch()
          toast.success(resp?.data?.message)
          navigate("/cms/faqs")
        } else {
          toast.error(resp?.data?.message)
        }
      } catch (err) {
        console.error(err);
      }
    }
  });

  return (
    <>
      {loadingAddFaq && <Loader />}
      <Row>
        <Col>
          <PageHeader
            titles={`FAQs (${activeTab?.toUpperCase()})`}
            active="Add FAQs"
            items={["Home", "FAQs Details"]}
            links={["/dashboard", "/cms/faqs"]}
          />
        </Col>
      </Row>
      <Row>
        <Col>
          <div className="bf-hero"><div><h4>Add FAQ</h4><small>Create a new question and answer</small></div></div>
      <Form onSubmit={formik.handleSubmit}>
        <section className="bf-card"><div className="bf-card-body">
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status <span className='text-danger'>*</span></Form.Label>
                      <Form.Select
                        name='status'
                        value={formik.values.status}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={formik.touched.status && !!formik.errors.status}
                      >
                        <option value={true}>Active</option>
                        <option value={false}>Inactive</option>
                      </Form.Select>
                      {formik.touched.status && formik.errors.status && (
                        <Form.Text className="text-danger">{formik.errors.status}</Form.Text>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Question <span className='text-danger'>*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="question"
                    value={formik.values.question}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    isInvalid={formik.touched.question && !!formik.errors.question}
                    placeholder="Enter the question"
                  />
                  {formik.touched.question && formik.errors.question && (
                    <Form.Text className="text-danger">{formik.errors.question}</Form.Text>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Answer <span className='text-danger'>*</span></Form.Label>
                  <SunEditor
                    setOptions={options_for_sunEditor}
                    setContents={formik.values.answer}
                    onChange={(content) => {
                      formik.setFieldValue('answer', content);
                    }}
                    onBlur={() => formik.setFieldTouched('answer', true)}
                  />
                  {formik.touched.answer && formik.errors.answer && (
                    <Form.Text className="text-danger">{formik.errors.answer}</Form.Text>
                  )}
                </Form.Group>

                </div></section>
        <div className="bf-actions">
          <Button variant="light" type="button" onClick={() => navigate('/cms/faqs')}>Cancel</Button>
          <Button variant="primary" type="submit">Save FAQ</Button>
        </div>
      </Form>
        </Col>
      </Row>
    </>
  );
}