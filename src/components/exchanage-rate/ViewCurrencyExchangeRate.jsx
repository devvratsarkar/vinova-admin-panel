import React from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../layouts/layoutcomponents/pageheader";
import Loader from "../../layouts/layoutcomponents/loader";
import "../inventory-with-variant/inventory.css";
import { usePermissions } from "../../commondata/usePermissions";
import { useGetExchangeRateByIdQuery } from "../../redux/features/exchangeRateAPIEndPoint";
import { useGetAllCurrenciesQuery } from "../../redux/features/currencyCountryAPIEndPoint";

export default function ViewCurrencyExchangeRate() {
    const { id } = useParams();
    const { can } = usePermissions();
    const { data: currencies } = useGetAllCurrenciesQuery();
    const { data, isLoading } = useGetExchangeRateByIdQuery(id);
    const exchange = data?.data || {};

    const findCurrency = (ref) => {
        const currencyId = ref?._id ?? ref;
        return currencies?.data?.find?.((item) => item._id === currencyId) || (typeof ref === "object" ? ref : null);
    };
    const currencyLabel = (currency) => (currency ? `${currency.name} (${currency.code})` : "");

    const base = findCurrency(exchange.base_currency);
    const target = findCurrency(exchange.target_currency);

    return (
        <>
            <PageHeader
                titles="Exchange Rate"
                active="View Exchange Rate"
                items={["Home", "Exchange Rate List"]}
                links={["/dashboard", "/currency-exchange-rate-list"]}
            />
            {isLoading ? (
                <Loader />
            ) : (
                <>
                    <div className="inv-hero">
                        <div>
                            <h4>{base && target ? `${base.code} → ${target.code}` : "Exchange rate"}<span className={`inv-pill ${exchange.status ? "ok" : "bad"}`}>{exchange.status ? "Active" : "Inactive"}</span></h4>
                            <small>{currencyLabel(base)}{base && target ? " to " : ""}{currencyLabel(target)}</small>
                        </div>
                        <div className="inv-hero-actions">
                            <Link to="/currency-exchange-rate-list" className="btn btn-light">Back</Link>
                            {can("CurrencyExchangeRate", "edit") && <Link to={`/edit-currency-exchange-rate/${id}`} className="btn btn-primary"><i className="fe fe-edit me-1"></i>Edit rate</Link>}
                        </div>
                    </div>
                    <div className="inv-stats">
                        <div className="inv-stat"><span>Exchange rate</span><strong>{exchange.rate ?? "—"}</strong></div>
                        <div className="inv-stat"><span>Base currency</span><strong style={{ fontSize: 17 }}>{currencyLabel(base) || "—"}</strong></div>
                        <div className="inv-stat"><span>Target currency</span><strong style={{ fontSize: 17 }}>{currencyLabel(target) || "—"}</strong></div>
                    </div>
                </>
            )}
        </>
    );
}
