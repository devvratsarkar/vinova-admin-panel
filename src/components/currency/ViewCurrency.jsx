import React from "react";
import { useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import { Link } from "react-router-dom";
import "../inventory-with-variant/inventory.css";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetAllCoutriesQuery, useGetCurrencyByIdQuery } from "../../redux/features/currencyCountryAPIEndPoint";

export default function ViewCurrency() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data: countryData } = useGetAllCoutriesQuery();
    const { data, isLoading } = useGetCurrencyByIdQuery(id);
    const currency = data?.data || {};

    const countryId = currency.country_id?._id ?? currency.country_id;
    const country =
        countryData?.data?.find?.((item) => item._id === countryId)?.name || currency.country_id?.name;

    return (
        <>
            <PageHeader
                titles="Currency"
                active="View Currency"
                items={["Home", "Currency List"]}
                links={["/dashboard", "/currency-list"]}
            />
            {isLoading ? (
                <Loader />
            ) : (
                <>
                    <div className="inv-hero">
                        <div>
                            <h4>{currency.name || "Currency"}<span className={`inv-pill ${currency.status ? "ok" : "bad"}`}>{currency.status ? "Active" : "Inactive"}</span></h4>
                            <small>{country || "No country linked"}</small>
                        </div>
                        <div className="inv-hero-actions">
                            <Link to="/currency-list" className="btn btn-light">Back</Link>
                            {can("Currency", "edit") && <Link to={`/edit-currency/${id}`} className="btn btn-primary"><i className="fe fe-edit me-1"></i>Edit currency</Link>}
                        </div>
                    </div>
                    <div className="inv-stats">
                        <div className="inv-stat"><span>Code</span><strong>{currency.code || "—"}</strong></div>
                        <div className="inv-stat"><span>Symbol</span><strong>{currency.symbol || "—"}</strong></div>
                        <div className="inv-stat"><span>Country</span><strong style={{ fontSize: 17 }}>{country || "—"}</strong></div>
                    </div>
                </>
            )}
        </>
    );
}
