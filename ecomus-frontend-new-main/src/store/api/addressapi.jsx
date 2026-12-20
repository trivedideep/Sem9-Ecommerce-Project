import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const addressApi = createApi({
  reducerPath: 'addressApi',
  baseQuery: createBaseQuery('address'),
  endpoints: (builder) => ({
    getUserAddress: builder.query({
        query: () => ({
          url: `/userid`,
          method:'GET'
        })
      }),
    postCreateAddress: builder.mutation({
        query: (data) => ({
          url: `/`,
          method:'POST',
          body:data
        })
      }),
    postLoginUser: builder.mutation({
        query: (data) => ({
          url: `/login`,
          method:'POST',
          body:data
        })
      }),
    patchaddress: builder.mutation({
        query: ({id,data}) => ({
          url: `/${id}`,
          method:'PATCH',
          body:data
        })
      }),
      deleteAddress: builder.mutation({
        query: (id) => ({
          url: `/${id}`,
          method:'DELETE'
        })
      }),
  }),
})

export const { useGetUserAddressQuery,usePostCreateAddressMutation,usePostLoginUserMutation,usePatchaddressMutation,useDeleteAddressMutation } = addressApi