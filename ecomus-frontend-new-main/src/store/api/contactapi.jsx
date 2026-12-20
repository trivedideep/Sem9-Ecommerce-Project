import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const contactApi = createApi({
  reducerPath: 'contactApi',
  baseQuery: createBaseQuery(),
  endpoints: (builder) => ({
    postContact: builder.mutation({
        query: (data) => ({
          url: `/contactus`,
          method:'POST',
          body:data
        })
      }),
  }),
})

export const { usePostContactMutation } = contactApi