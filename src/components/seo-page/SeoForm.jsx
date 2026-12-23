import React, { useEffect, useRef } from 'react';
import { Form, Col, Row } from 'react-bootstrap';

const TITLE_KEYS = ['title', 'category_name', 'frame_name', 'brand_name', 'name', 'page_title', 'career_title', 'lens_name', 'accessory_name'];
const DESC_KEYS = ['description', 'short_description', 'short_desc', 'content', 'body', 'page_description', 'about', 'summary'];

function detectField(values, keys) {
    if (!values) return '';
    for (const key of keys) {
        if (values[key] && typeof values[key] === 'string' && values[key].trim()) {
            return values[key].trim();
        }
    }
    return '';
}

function stripHtml(html) {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildSeoFields(values) {
    const title = detectField(values, TITLE_KEYS);
    const rawDesc = detectField(values, DESC_KEYS);
    const description = rawDesc ? stripHtml(rawDesc).slice(0, 160) : title;
    const keywords = title ? title.split(/\s+/).filter(w => w.length > 2).join(', ') : '';
    const ogTag = title ? `og:title=${title}\nog:description=${description}\nog:type=website` : '';
    const schemaMarkup = title
        ? JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "name": title, "description": description }, null, 2)
        : '';
    return { meta_title: title, meta_description: description, meta_keywords: keywords, og_tag: ogTag, schema_markup: schemaMarkup };
}

function SeoForm({ touched, handleChange, values, errors, handleBlur, readOnlyStatus, setFieldValue }) {
    // Track last auto-generated meta_title so we can detect manual edits
    const lastAutoTitle = useRef('');
    // Track whether we have done the initial auto-fill
    const initialFilled = useRef(false);

    const detectedTitle = detectField(values, TITLE_KEYS);
    const detectedDesc = detectField(values, DESC_KEYS);

    useEffect(() => {
        if (!setFieldValue || readOnlyStatus || !detectedTitle) return;

        // If meta_title already has a value that we did NOT generate (e.g. loaded from API or manually typed),
        // mark as already filled and do not auto-generate.
        if (values?.meta_title && values.meta_title !== lastAutoTitle.current) {
            initialFilled.current = true;
            return;
        }

        // Once the user has manually edited (initialFilled from API data), stop auto-generating.
        if (initialFilled.current && values?.meta_title !== lastAutoTitle.current) return;

        // Debounce: wait 500ms after the user stops typing before filling
        const timer = setTimeout(() => {
            const generated = buildSeoFields(values);
            lastAutoTitle.current = generated.meta_title;
            initialFilled.current = true;
            Object.entries(generated).forEach(([key, val]) => setFieldValue(key, val));
        }, 500);

        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [detectedTitle, detectedDesc]);

    return (
        <>
            <Row>
                <Col md={6}>
                    <Form.Group>
                        <Form.Label>Meta Title</Form.Label>
                        <Form.Control
                            name='meta_title'
                            value={values?.meta_title || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            readOnly={readOnlyStatus}
                        />
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group>
                        <Form.Label>Meta Description</Form.Label>
                        <Form.Control
                            name='meta_description'
                            value={values?.meta_description || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            readOnly={readOnlyStatus}
                        />
                    </Form.Group>
                </Col>
            </Row>
            <Row>
                <Col md={6}>
                    <Form.Group>
                        <Form.Label>Meta Keywords</Form.Label>
                        <Form.Control
                            as="textarea"
                            name='meta_keywords'
                            value={values?.meta_keywords || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            rows={4}
                            readOnly={readOnlyStatus}
                        />
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group>
                        <Form.Label>OG Tags</Form.Label>
                        <Form.Control
                            as="textarea"
                            name='og_tag'
                            value={values?.og_tag || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            rows={4}
                            readOnly={readOnlyStatus}
                        />
                    </Form.Group>
                </Col>
            </Row>
            <Row>
                <Col md={12}>
                    <Form.Group>
                        <Form.Label>Schema Markups</Form.Label>
                        <Form.Control
                            as="textarea"
                            name='schema_markup'
                            value={values?.schema_markup || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            rows={4}
                            readOnly={readOnlyStatus}
                        />
                    </Form.Group>
                </Col>
            </Row>
        </>
    );
}

export default SeoForm;
