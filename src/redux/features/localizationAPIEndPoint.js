import { catalogueSlice } from "../services/catalogueSlice";

// Website Translations (site_texts): English is the key and never changes; only Persian and Arabic are edited.
export const localizationAPIEndPoint = catalogueSlice.injectEndpoints({
    endpoints: (builder) => ({
        // params: { page, limit, search, missing: "persian" | "arabic" }
        getSiteTexts: builder.query({
            query: (params) => ({ url: "/site-texts", params }),
        }),
        addSiteText: builder.mutation({
            query: (body) => ({ url: "/site-texts", method: "POST", body }),
        }),
        // body: { persian, arabic }
        editSiteText: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/site-texts/${id}`, method: "PUT", body }),
        }),
    }),
});

export const { useGetSiteTextsQuery, useAddSiteTextMutation, useEditSiteTextMutation } = localizationAPIEndPoint;
