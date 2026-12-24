import { catalogueSlice } from "../services/catalogueSlice";
import { listParams, listRequest } from "./listParams";

export const faqAPIEndPoint = catalogueSlice.injectEndpoints({
    endpoints: (builder) => ({
        // no params = the plain list (forms); page / limit / search / status / dates = the paginated list of the table
        getAllFaq: builder.query({
            query: (params = {}) => params?.export
                ? listRequest(`/faqs`, params, "faqs.csv")
                : ({
                    url: `/faqs`,
                    params: listParams(params),
                }),
            providesTags: ["Faqs"],
        }),
        getSingleFaq: builder.query({
            query: (id) => `/faqs/${id}`
        }),
        addFaq: builder.mutation({
            query: (formData) => ({
                url: `/faqs`,
                method: "POST",
                body: formData
            }),
            invalidatesTags: ["Faqs"],
        }),
        updateFaq: builder.mutation({
            query: ({ id, formData }) => ({
                url: `/faqs/${id}`,
                method: "PUT",
                body: formData
            }),
            invalidatesTags: ["Faqs"],
        }),
        deleteFaq: builder.mutation({
            query: (id) => ({
                url: `/faqs/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Faqs"],
        }),
        updateFaqStatus: builder.mutation({
            query: ({ id, formData }) => ({
                url: `/faqs-status/${id}`,
                method: "PUT",
                body: formData
            }),
            invalidatesTags: ["Faqs"],
        }),

    }),
});

export const { useGetAllFaqQuery, useGetSingleFaqQuery, useAddFaqMutation, useUpdateFaqMutation, useDeleteFaqMutation, useUpdateFaqStatusMutation } = faqAPIEndPoint;
