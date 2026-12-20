import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const wishlistApi = createApi({
  reducerPath: 'wishlistApi',
  tagTypes: ['Wishlist'],
  baseQuery: createBaseQuery(),
  endpoints: (builder) => ({
    getWishlistProduct: builder.query({
      query: () => ({
        url: `wishlist/wishlistitem`,
        method:'GET'
      }),
      providesTags: ['Wishlist']
    }),
    getWishlistCount: builder.query({
      query: () => ({
        url: `wishlist/wishlistcount`,
        method:'GET'
      }),
      providesTags: ['Wishlist']
    }),
    postWishlistItem: builder.mutation({
        query: (data) => ({
          url: `wishlist`,
          method:'POST',
          body:data
        }),
        invalidatesTags: ['Wishlist']
      }),
    postDeleteWishlist: builder.mutation({
        query: (data) => ({
          url: `wishlist/removewishlist`,
          method:'POST',
          body:data
        }),
        invalidatesTags: ['Wishlist']
      }),
  }),
})

export const { usePostWishlistItemMutation,useGetWishlistProductQuery,usePostDeleteWishlistMutation,useGetWishlistCountQuery } = wishlistApi