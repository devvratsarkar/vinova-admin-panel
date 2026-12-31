import { Country, State } from 'country-state-city'

// Currency of each market (one currency per country)
const MARKET_CURRENCY = { IR: 'IRR', AE: 'AED', GB: 'GBP', US: 'USD' }

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'

// Persian / Arabic-Indic digits -> 0-9
export const toEnglishDigits = (value = '') =>
    String(value)
        .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

// 0-9 -> Persian digits (Iran forms show the number in Persian digits)
export const toPersianDigits = (value = '') =>
    toEnglishDigits(value).replace(/\d/g, (d) => PERSIAN_DIGITS[d])

// Everything a form needs about the market selected in the header: name, dial code, currency, states, flag
export const marketCountry = (code) => {
    const cc = String(code || 'IR').toUpperCase()
    const country = Country.getCountryByCode(cc)
    return {
        code: cc,
        name: country?.name || cc,
        dial: String(country?.phonecode || '').replace(/^\+/, '').split(/\D/)[0],
        currency: MARKET_CURRENCY[cc] || country?.currency || '',
        flag: country?.flag || '',
        states: State.getStatesOfCountry(cc),
        persianDigits: cc === 'IR',
        maxLength: cc === 'IR' ? 11 : 15,
    }
}

// Typed phone -> the digits kept in the form (Persian digits for Iran, 0-9 elsewhere)
export const cleanLocalPhone = (value, market) => {
    const digits = toEnglishDigits(value).replace(/\D/g, '').slice(0, market.maxLength)
    return market.persianDigits ? toPersianDigits(digits) : digits
}

// Saved phone (+98912..., +971 50...) -> the local part shown in the form
export const localPhone = (phone = '', market) => {
    const digits = toEnglishDigits(phone).replace(/\s+/g, '')
    const withoutDial = market.dial ? digits.replace(new RegExp(`^\\+?${market.dial}`), '') : digits
    return cleanLocalPhone(withoutDial, market)
}

// Local part -> the phone sent to the API: "+<dial> <digits>"
export const fullPhone = (local, market) => `+${market.dial} ${toEnglishDigits(local ?? '')}`
