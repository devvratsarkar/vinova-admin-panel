import { Link, useLocation } from 'react-router-dom'
import { base, compact, currencyLabel } from './format'
import { usePermissions } from '../../commondata/usePermissions'

function shownCount(value) {
  if (value === null || value === undefined || value === '') return 'NA'
  return Number(value).toLocaleString('en-US')
}

function shownMoney(value) {
  if (value === null || value === undefined || value === '') return 'NA'
  return compact(value)
}

function MoneyCell({ to, title, value, unit, note }) {
  const body = (
    <>
      <p>{title}</p>
      <strong>
        {value}
        {unit ? <span>{unit}</span> : null}
      </strong>
      <em>{note}</em>
    </>
  )
  if (!to) return <div>{body}</div>
  return <Link to={to}>{body}</Link>
}


export default function IncomeBooks({ data }) {
  const { search } = useLocation()
  const lang = new URLSearchParams(search).get('lang')
  const { country } = usePermissions()
  const cur = currencyLabel(country)
  const orders = (params = {}) => {
    const query = new URLSearchParams({ ...(lang ? { lang } : {}), ...params })
    return `${base}orders?${query}`
  }

  return (
    <>
      <div className="sa-books-head" id="sa-income">
        <div>
          <h2>Super Admin income</h2>
          <p>Money Vinova keeps.</p>
        </div>
      </div>
      <div className="sa-board-money sa-books-income">
        <MoneyCell
          to={orders()}
          title="Product sales"
          value={shownMoney(data.sales)}
          unit={cur}
          note="Glasses, lenses, and accessories, after coupons."
        />
        <MoneyCell
          to={`${base}optometrist/memberships-plans`}
          title="Plan fees"
          value={shownMoney(data.membership)}
          unit={cur}
          note="What optometrists pay for their plan."
        />
        <MoneyCell
          to={`${base}optometrist/memberships-plans`}
          title="Platform fee"
          value={shownMoney(data.platformFee)}
          unit={cur}
          note="Vinova’s share of optometrist orders."
        />
        <MoneyCell
          to={`${base}optometrist/enquiry`}
          title="Booking fees"
          value={shownMoney(data.optometristAppointmentFees)}
          unit={cur}
          note={`${shownCount(data.totalAppointments)} bookings · ${shownMoney(data.optometristAppointmentFees)} ${cur} in appointment fees.`}
        />
      </div>
      {/* Optometrist expenses */}
      <div className="sa-books-head">
        <div>
          <h2>Optometrist expenses</h2>
          <p>Paid back or owed to optometrists. Not Vinova earnings.</p>
        </div>
      </div>
      <div className="sa-board-money sa-books-opt-expenses">
        <MoneyCell
          to={`${base}optometrist/memberships-plans`}
          title="Optometrist discounts"
          value={shownMoney(data.optometristDiscount)}
          unit={cur}
          note={`${shownCount(data.optometristDiscountUses)} times optometrist coupons applied. Give %. Not earnings.`}
        />
        <MoneyCell
          to={`${base}optometrist/memberships-plans`}
          title="Optometrist commission"
          value={shownMoney(data.optometristCommission)}
          unit={cur}
          note="Optometrist Take %. Not Vinova earnings."
        />
        <MoneyCell
          to={`${base}optometrist/enquiry`}
          title="Booking fees"
          value={shownMoney(data.optometristAppointmentFees)}
          unit={cur}
          note={`${shownCount(data.totalAppointments)} appointments settled. Optometrist earnings from booking plans.`}
        />
        <MoneyCell
          to={`${base}optometrist/withdrawal-request?status=Pending`}
          title="Optometrist withdrawal requests"
          value={shownCount(data.optometristWithdrawalCount)}
          unit="requests"
          note={`${shownMoney(data.optometristWithdrawals)} ${cur} optometrists asked to be paid`}
        />
      </div>

      {/* Other expenses */}
      <div className="sa-books-head">
        <div>
          <h2>Other expenses</h2>
          <p>Refunds, discounts, and other deductions. Not Vinova earnings.</p>
        </div>
      </div>
      <div className="sa-board-money sa-books-other-expenses">
        <MoneyCell
          to={`${base}coupons`}
          title="Coupon discounts"
          value={shownMoney(data.couponDiscount)}
          unit={cur}
          note={`${shownCount(data.discountCount)} times store coupons applied. Not earnings.`}
        />
        <MoneyCell
          to={orders({ status: 'refunded' })}
          title="Order payment refund"
          value={shownCount(data.refundCount)}
          unit="refunds"
          note={`${shownMoney(data.refunds)} ${cur} refunded on orders.`}
        />
        <MoneyCell
          to={`${base}affiliate/coupon-request`}
          title="Affiliate discounts"
          value={shownMoney(data.affiliateDiscount)}
          unit={cur}
          note={`${shownCount(data.affiliateDiscountUses)} times affiliate coupons applied. Give %. Not earnings.`}
        />
        <MoneyCell
          to={`${base}affiliate/withdrawal-request`}
          title="Affiliate commission"
          value={shownMoney(data.affiliateCommission)}
          unit={cur}
          note="Affiliate Take %. Not Vinova earnings."
        />
        <MoneyCell
          to={`${base}affiliate/withdrawal-request?status=Pending`}
          title="Affiliate withdrawals waiting"
          value={shownCount(data.withdrawalCount)}
          unit="requests"
          note={`${shownMoney(data.attention?.withdrawals)} ${cur} affiliates asked to be paid`}
        />
      </div>
    </>
  )
}
