import { catalogueSlice } from "../services/catalogueSlice";

// Website translations (see DYNAMIC_TRANSLATIONS.md). They are the same for every country.
const global = { "x-force-country": "AE" };

export const siteTextAPIEndPoint = catalogueSlice.injectEndpoints({
    endpoints: (builder) => ({
        // params: page, limit, search, missing ("persian" | "arabic")
        getAllSiteTexts: builder.query({
            query: (params = {}) => {
                const query = {};
                ["page", "limit", "search", "missing"].forEach((key) => {
                    if (params?.[key]) query[key] = params[key];
                });
                return { url: `/site-texts`, params: query, headers: global };
            },
            providesTags: ["SiteTexts"],
        }),
        addSiteText: builder.mutation({
            query: (body) => ({ url: `/site-texts`, method: "POST", body, headers: global }),
            invalidatesTags: ["SiteTexts"],
        }),
        // only persian and arabic are sent: the English text is the key and never changes
        updateSiteText: builder.mutation({
            query: ({ id, body }) => ({ url: `/site-texts/${id}`, method: "PUT", body, headers: global }),
            invalidatesTags: ["SiteTexts"],
        }),
    }),
});

export const { useGetAllSiteTextsQuery, useAddSiteTextMutation, useUpdateSiteTextMutation } = siteTextAPIEndPoint;
