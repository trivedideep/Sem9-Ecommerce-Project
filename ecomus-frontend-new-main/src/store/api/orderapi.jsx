import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const orderApi = createApi({
  reducerPath: 'orderApi',
  baseQuery: createBaseQuery(),
  endpoints: (builder) => ({
    getOrderByUser: builder.query({
      query: () => ({
        url: `order/orderbyuser`,
        method: 'GET'
      })
    }),
    getOrderById: builder.query({
      query: (id) => ({
        url: `order/${id}`,
        method: 'GET'
      })
    }),
    postOrder: builder.mutation({
      query: (data) => ({
        url: `order`,
        method: 'POST',
        body: data
      })
    }),
    getRecommendations: builder.query({
      query: (productId) => ({
        url: `order/recommendations/${productId}`,
        method: 'GET'
      })
    }),
  }),
})

export const { usePostOrderMutation, useGetOrderByUserQuery, useGetOrderByIdQuery, useGetRecommendationsQuery } = orderApi