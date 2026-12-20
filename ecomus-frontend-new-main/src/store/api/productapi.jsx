import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const productApi = createApi({
  reducerPath: 'productApi',
  baseQuery: createBaseQuery('product'),
  endpoints: (builder) => ({
    getProductByCategory: builder.query({
        query: ({id,url}) => ({
          url: `product-by-category/${id}/?${url}`,
          method:'GET'
        })
      }),
    getProductBySearch: builder.query({
        query: (name) => ({
          url: `search/${name}`,
          method:'GET'
        })
      }),
    getSingleProduct: builder.query({
        query: (id) => ({
          url: `/product-detail/${id}`,
          method:'GET'
        })
      }),
  }),
})

export const {useGetProductByCategoryQuery,useGetSingleProductQuery,useGetProductBySearchQuery } = productApi