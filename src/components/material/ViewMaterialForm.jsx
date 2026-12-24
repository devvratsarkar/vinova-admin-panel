import React from "react";
import { useParams } from "react-router-dom";
import DetailView from "../common/DetailView";
import Loader from "../../layouts/layoutcomponents/loader";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllMaterialsQuery } from "../../redux/features/materialAPIEndPoint";

const getMaterialId = (row) => row?.id ?? row?._id;

export default function ViewMaterialForm() {
  const { id } = useParams();
  const { can } = usePermissions();
  const { data, isLoading } = useGetAllMaterialsQuery();

  if (isLoading) return <Loader />;

  const list = Array.isArray(data?.data?.data) ? data.data.data : Array.isArray(data?.data) ? data.data : [];
  const material = list.find((item) => String(getMaterialId(item)) === String(id));
  const active = Boolean(material?.status);

  return (
    <DetailView
      title={material?.name}
      badges={[{ label: active ? "Active" : "Inactive", tone: active ? "success" : "neutral" }]}
      editTo={material && can("Material", "edit") ? `/catalogue/material/edit/${id}` : null}
    />
  );
}
