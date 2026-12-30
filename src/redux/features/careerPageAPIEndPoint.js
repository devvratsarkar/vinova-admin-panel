import { catalogueSlice } from "../services/catalogueSlice";

export const careerPageAPIEndPoint = catalogueSlice.injectEndpoints({
    endpoints: (builder) => ({
        getCareerPage: builder.query({
            query: (lang = "en") => `/get-career-page?lang=${lang}`,
            providesTags: ["CareerPage"],
        }),
        addUpdateCareerPage: builder.mutation({
            query: (formData) => ({
                url: `/add-update-career`,
                method: "POST",
                body: formData
            }),
            invalidatesTags: ["CareerPage"],
        })
    }),
});

export const { useGetCareerPageQuery, useAddUpdateCareerPageMutation } = careerPageAPIEndPoint;