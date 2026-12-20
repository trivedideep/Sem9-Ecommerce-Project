import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const cartApi = createApi({
  reducerPath: 'cartApi',
  tagTypes: ['Cart'],
  baseQuery: createBaseQuery(),
  endpoints: (builder) => ({
    getCartProduct: builder.query({
      query: () => ({
        url: `cart/addtocartlist`,
        method:'GET'
      }),
      providesTags: ['Cart']
    }),
    getCartCount: builder.query({
      query: () => ({
        url: `cart/cartcount`,
        method:'GET'
      }),
      providesTags: ['Cart']
    }),
    postCartItem: builder.mutation({
        query: (data) => ({
          url: `cart`,
          method:'POST',
          body:data
        }),
        invalidatesTags: ['Cart']
      }),
    postUpdateCart: builder.mutation({
        query: (data) => ({
          url: `cart/updateqty`,
          method:'POST',
          body:data
        }),
        invalidatesTags: ['Cart']
      }),
    deleteCart: builder.mutation({
        query: (id) => ({
          url: `cart/${id}`,
          method:'DELETE'
        }),
        invalidatesTags: ['Cart']
      }),
  }),
})

export const { usePostCartItemMutation,useGetCartProductQuery,useDeleteCartMutation,usePostUpdateCartMutation,useGetCartCountQuery } = cartApi