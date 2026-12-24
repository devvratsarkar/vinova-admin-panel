import React from "react";
import { Modal, Button } from "react-bootstrap";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { closeModal } from "../../../redux/slices/allModalSlice";
import { useGetAllFiltersQuery } from "../../../redux/features/FiltersAPIEndPoint";
import DetailView from "../../common/DetailView";

export default function ViewCustumFieldValue() {
  const dispatch = useDispatch();
  const { isOpen, data } = useSelector((state) => state.allCommonModal);
  const { data: filtersResponse } = useGetAllFiltersQuery();
  const filterPayload = filtersResponse?.data;
  const filtersList = Array.isArray(filterPayload) ? filterPayload : Array.isArray(filterPayload?.data) ? filterPayload.data : [];

  const attributeType = data?.data?.data?.custom_field?.attribute_type;
  const isSelectType = attributeType === "Select" || attributeType === "select";
  const isColorType = attributeType === "Color" || attributeType === "color";
  const filterOptions = filtersList
    .filter((f) => f?.deletedAt == null)
    .map((filter) => ({ value: filter._id, label: filter.name }));
  const selectedFilterOption =
    filterOptions?.find((opt) => opt.value === data?.row?.filter_id) ||
    filterOptions?.find((opt) => opt.label === data?.row?.attribute_name) ||
    (data?.row?.attribute_name ? { value: "", label: data.row.attribute_name } : null);

  const attributeValue = isSelectType ? selectedFilterOption?.label : data?.row?.attribute_name;
  const color = data?.row?.color;

  return (
    <div>
      <Modal show={isOpen}>
        <Modal.Header className="justify-content-center mx-2">
          <Modal.Title as="h4" className="fw-semibold lh-1 my-auto text-center">View Custom Field Value</Modal.Title>
        </Modal.Header>
        <Button onClick={() => dispatch(closeModal())} className="btn-close position-absolute end-0 p-3" variant="" ><i className="fe fe-x fw-bolder"></i></Button>
        <Modal.Body className="p-2">
          <DetailView
            compact
            title={attributeValue}
            facts={[
              { label: isSelectType ? "Lens Type" : "Attribute Value", value: attributeValue },
              { label: "List Order", value: data?.row?.list_order },
              ...(isColorType
                ? [
                    {
                      label: "Color",
                      value: color ? (
                        <span className="d-inline-flex align-items-center gap-2">
                          <span
                            className="d-inline-block border rounded"
                            style={{ width: 24, height: 24, backgroundColor: color }}
                          />
                          {color}
                        </span>
                      ) : undefined,
                    },
                  ]
                : []),
            ]}
          />
        </Modal.Body>
      </Modal>
    </div>
  );
}
