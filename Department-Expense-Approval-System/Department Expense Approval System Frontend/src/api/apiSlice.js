import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: ['Claim', 'Budget', 'Summary'],
  endpoints: (builder) => ({

    // ---- Expense Claims ----
    submitClaim: builder.mutation({
      query: (claim) => ({
        url: '/claims',
        method: 'POST',
        body: claim,
      }),
      invalidatesTags: ['Claim', 'Summary'],
    }),

    getClaims: builder.query({
      // filters: { department, month, year, status, category }
      query: (filters = {}) => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.append(key, value);
          }
        });
        return `/claims?${params.toString()}`;
      },
      providesTags: ['Claim'],
    }),

    getClaimById: builder.query({
      query: (id) => `/claims/${id}`,
      providesTags: (result, error, id) => [{ type: 'Claim', id }],
    }),

    approveClaim: builder.mutation({
      query: ({ id, reviewRemark }) => ({
        url: `/claims/${id}/approve`,
        method: 'PUT',
        body: { reviewRemark },
      }),
      invalidatesTags: ['Claim', 'Summary'],
    }),

    rejectClaim: builder.mutation({
      query: ({ id, reviewRemark }) => ({
        url: `/claims/${id}/reject`,
        method: 'PUT',
        body: { reviewRemark },
      }),
      invalidatesTags: ['Claim', 'Summary'],
    }),

    // ---- Department Budgets ----
    getBudgets: builder.query({
      query: () => '/budgets',
      providesTags: ['Budget'],
    }),

    getBudgetById: builder.query({
      query: (id) => `/budgets/${id}`,
      providesTags: (result, error, id) => [{ type: 'Budget', id }],
    }),

    createBudget: builder.mutation({
      query: (budget) => ({
        url: '/budgets',
        method: 'POST',
        body: budget,
      }),
      invalidatesTags: ['Budget', 'Summary'],
    }),

    // ---- Monthly Finance Summary ----
    getMonthlySummary: builder.query({
      query: ({ department, month, year }) =>
        `/summary?department=${encodeURIComponent(department)}&month=${month}&year=${year}`,
      providesTags: ['Summary'],
    }),
  }),
});

export const {
  useSubmitClaimMutation,
  useGetClaimsQuery,
  useGetClaimByIdQuery,
  useApproveClaimMutation,
  useRejectClaimMutation,
  useGetBudgetsQuery,
  useGetBudgetByIdQuery,
  useCreateBudgetMutation,
  useGetMonthlySummaryQuery,
} = apiSlice;
