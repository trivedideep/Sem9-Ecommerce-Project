import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './baseQuery'
export const userApi = createApi({
  reducerPath: 'userApi',
  tagTypes: ['User'],
  baseQuery: createBaseQuery('user'),
  endpoints: (builder) => ({
    getUserInfo: builder.query({
      query: () => ({
        url: `/userinfo`,
        method: 'GET'
      }),
      providesTags: ['User'],
    }),
    postCreateUser: builder.mutation({
      query: (data) => ({
        url: `/register`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['User'],
    }),
    postLoginUser: builder.mutation({
      query: (data) => ({
        url: `/login`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['User'],
    }),
    postGoogleAuth: builder.mutation({
      query: (data) => ({
        url: `/google`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    patchUser: builder.mutation({
      query: (data) => ({
        url: `/`,
        method: 'PATCH',
        body: data
      }),
      invalidatesTags: ['User'],
    }),
  }),
})

export const {
  useGetUserInfoQuery,
  usePostCreateUserMutation,
  usePostLoginUserMutation,
  usePostGoogleAuthMutation,
  usePatchUserMutation,
} = userApi