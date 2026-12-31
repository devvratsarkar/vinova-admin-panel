import { createApi, fetchBaseQuery, defaultSerializeQueryArgs } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '../../utils/config';
import toast from 'react-hot-toast';
import { withLangForGetIfSuperAdmin, getSelectedLang } from '../utils/appendLangToUrl';


const selectToken = state => state.auth.token;
const selectCountry = state => state.auth.country;
const baseQuery = fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: async (headers, { getState }) => {
        const token = selectToken(getState());
        const country = selectCountry(getState());
        headers.set('client-id', '');
        headers.set('client-key', '');
        headers.set('Authorization', `Bearer ${token}`);
        // ✅ check if endpoint added forced header
        const forcedCountry = headers.get("x-force-country");

        if (forcedCountry) {
            headers.set("x-country-code", forcedCountry);
            headers.delete("x-force-country");   // optional cleanup
        } else {
            headers.set("x-country-code", country || "AE");
        }

        return headers;
    },
});

const baseQueryWithAuth = async (args, api, extraOptions) => {
    try {
        const finalArgs = withLangForGetIfSuperAdmin(args, api);
        const result = await baseQuery(finalArgs, api, extraOptions);
        if (result.error) {
            toast.error(result?.error?.data?.message)
            throw new Error(result?.error?.data?.message || result?.error?.error);
        } else {
            return { data: result.data };
        }
    } catch (error) {
        return { error: error.message || 'error2' };
    }
};


export const catalogueSlice = createApi({
    reducerPath: 'catalogueSlice',
    baseQuery: baseQueryWithAuth,
    // The language (and country) of the panel is added to every GET request, so it is part of the cache key too:
    // switching the language tab must load that language's data, not show the cached copy of the previous one.
    serializeQueryArgs: (options) => {
        const country = typeof localStorage !== 'undefined' ? localStorage.getItem('country') : '';
        return `${defaultSerializeQueryArgs(options)}|lang=${getSelectedLang() || ''}|country=${country || ''}`;
    },
    tagTypes: ['MediaList', 'StaffList', 'RolesList', 'Orders', 'HtoOrders', 'MembershipPlans', 'Optometrists', 'OptometristWithdrawals', 'AffiliateWithdrawals', 'AffiliateCoupons', 'CareerPage', 'Wishlist', 'CustomFieldValues', 'Frames', 'DeletedFrames', 'Categories', 'DeletedCategories', 'Brands', 'DeletedBrands', 'Lenses', 'DeletedLenses', 'Filters', 'DeletedFilters', 'LensColors', 'DeletedLensColors', 'LensThickness', 'DeletedLensThickness', 'CustomFields', 'DeletedCustomFields', 'Coupons', 'DeletedCoupons', 'Questions', 'DeletedQuestions', 'Materials', 'Faqs', 'Disputes', 'DisputeThread', 'ContactLensTypes', 'Inventory', 'DeletedInventory', 'InventoryWithoutVariant', 'DeletedInventoryWithoutVariant', 'ContactLenses', 'DeletedContactLenses', 'Accessories', 'DeletedAccessories', 'SiteTexts'],
    endpoints: builder => ({}),
});

