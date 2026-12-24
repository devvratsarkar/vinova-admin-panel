import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllQuestionsQuery, useGetQuestionByIdQuery } from "../../redux/features/questionsAPIEndPoint";

const TYPES = { multiple_choice: "Multiple Choice", yes_no: "Yes/No", text: "Text" };
const CATEGORIES = { frame: "Frame", sunglasses: "Sunglasses", contact_lens: "Contact Lens" };
const OPERATORS = { equals: "Equals", greater_than: "Greater Than", less_than: "Less Than", in: "In" };

const Table = ({ headers, rows }) =>
    rows.length ? (
        <div className="dv-table-wrap">
            <table className="table table-bordered mb-0">
                <thead>
                    <tr>
                        {headers.map((header) => <th key={header}>{header}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => (
                        <tr key={index}>
                            {row.map((cell, cellIndex) => <td key={cellIndex}>{cell === "" || cell == null ? "—" : String(cell)}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    ) : (
        <span className="dv-empty">Not added</span>
    );

export default function ViewQuestionForm() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data, isLoading, refetch } = useGetQuestionByIdQuery(id);
    const { data: allQuestions } = useGetAllQuestionsQuery();

    useEffect(() => {
        refetch();
    }, [refetch]);

    if (isLoading) return <Loader />;

    const question = data?.data || {};

    const list = Array.isArray(allQuestions?.data) ? allQuestions.data : allQuestions?.data?.data || [];
    const parentRef = question.dependsOn?.questionId;
    const parentId = parentRef?._id ?? parentRef?.id ?? parentRef;
    const parent = list.find?.((item) => (item.id ?? item._id) === parentId)?.text || parentRef?.text || parentId;

    const showOptions = question.type === "multiple_choice" || question.type === "yes_no";
    const options = (question.options || []).filter((option) => option?.value || option?.label);
    const conditions = (question.conditions || []).filter((item) => item?.field || item?.value || item?.operator);

    const sections = [];
    if (showOptions) {
        sections.push({
            title: "Options",
            content: <Table headers={["Value", "Label"]} rows={options.map((option) => [option.value, option.label])} />,
        });
    }
    sections.push({
        title: "Conditions",
        content: (
            <Table
                headers={["Field", "Value", "Operator"]}
                rows={conditions.map((item) => [item.field, item.value, OPERATORS[item.operator] || item.operator])}
            />
        ),
    });

    const badges = [];
    if (question.status !== undefined) {
        const active = question.status === true || question.status === "true";
        badges.push({ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" });
    }

    return (
        <DetailView
            title={question.text}
            badges={badges}
            editTo={can("Question", "edit") ? `/question/edit/${id}` : null}
            facts={[
                { label: "Question type", value: TYPES[question.type] || question.type },
                { label: "Category", value: CATEGORIES[question.category] || question.category },
                { label: "Order", value: question.order },
                { label: "Depends on question", value: parent },
                { label: "Depends on answer", value: question.dependsOn?.answer },
            ]}
            sections={sections}
        />
    );
}
