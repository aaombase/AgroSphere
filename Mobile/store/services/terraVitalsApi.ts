/**
 * TerraVitals / Farm Management / Digital Twin / Alerts / Intelligence APIs
 * RTK Query service for remaining backend endpoints
 */
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://localhost:5000/api";
const TOKEN_KEY = "auth_token";

const authBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: async (headers) => {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

// ── Farm Types ──
export interface Farm {
  _id: string;
  name: string;
  location: {
    state: string;
    district: string;
    village: string;
    coordinates?: { latitude: number; longitude: number };
  };
  area: number;
  soilType: string;
  crops: string[];
}

export interface CreateFarmRequest {
  name: string;
  location: {
    state: string;
    district: string;
    village: string;
    coordinates?: { latitude: number; longitude: number };
  };
  area: number;
  soilType: string;
  crops: string[];
}

// ── Alert Types ──
export interface Alert {
  _id: string;
  type: string;
  severity: "low" | "medium" | "high";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ── Digital Twin Types ──
export interface SimulationRequest {
  crop: string;
  area: number;
  soilType: string;
  scenario: {
    irrigation: string;
    fertilizer: string;
    pestControl: string;
  };
  duration: number;
}

export interface Simulation {
  _id: string;
  crop: string;
  area: number;
  soilType: string;
  scenario: any;
  results: any;
  createdAt: string;
}

// ── Intelligence Types ──
export interface PriceForecastRequest {
  commodity: string;
  market: string;
  days: number;
}

export interface SellingDecisionRequest {
  commodity: string;
  market: string;
  currentPrice: number;
  quantity: number;
}

export interface NearbyMandisRequest {
  latitude: number;
  longitude: number;
  commodity: string;
  radius: number;
}

// ── AI Assistant Types ──
export interface AssistantQueryRequest {
  query: string;
  language?: string;
}

export interface AssistantQueryResponse {
  answer: string;
  sources?: any[];
}

export const terraVitalsApi = createApi({
  reducerPath: "terraVitalsApi",
  baseQuery: authBaseQuery,
  tagTypes: ["Farm", "Alerts", "Simulation", "Intelligence"],
  endpoints: (builder) => ({
    // ── Farm Management ──

    // GET /api/farm/my
    getMyFarm: builder.query<{ success: boolean; data: Farm }, void>({
      query: () => "/farm/my",
      providesTags: ["Farm"],
    }),

    // POST /api/farm/create
    createFarm: builder.mutation<{ success: boolean; data: Farm }, CreateFarmRequest>({
      query: (body) => ({
        url: "/farm/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Farm"],
    }),

    // PUT /api/farm/update
    updateFarm: builder.mutation<{ success: boolean; data: Farm }, Partial<CreateFarmRequest>>({
      query: (body) => ({
        url: "/farm/update",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Farm"],
    }),

    // ── Alerts ──

    // GET /api/alerts?page=&limit=
    getAlerts: builder.query<
      { success: boolean; data: Alert[]; pagination?: any },
      { page?: number; limit?: number }
    >({
      query: ({ page = 1, limit = 20 }) => `/alerts?page=${page}&limit=${limit}`,
      providesTags: ["Alerts"],
    }),

    // PUT /api/alerts/read/:id
    markAlertRead: builder.mutation<any, string>({
      query: (id) => ({
        url: `/alerts/read/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Alerts"],
    }),

    // PUT /api/alerts/read/all
    markAllAlertsRead: builder.mutation<any, void>({
      query: () => ({
        url: "/alerts/read/all",
        method: "PUT",
      }),
      invalidatesTags: ["Alerts"],
    }),

    // ── Digital Twin ──

    // POST /api/digital-twin/simulate
    runSimulation: builder.mutation<any, SimulationRequest>({
      query: (body) => ({
        url: "/digital-twin/simulate",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Simulation"],
    }),

    // GET /api/digital-twin/history?page=&limit=
    getSimulationHistory: builder.query<
      { success: boolean; data: Simulation[] },
      { page?: number; limit?: number }
    >({
      query: ({ page = 1, limit = 10 }) =>
        `/digital-twin/history?page=${page}&limit=${limit}`,
      providesTags: ["Simulation"],
    }),

    // GET /api/digital-twin/simulation/:id
    getSimulationById: builder.query<any, string>({
      query: (id) => `/digital-twin/simulation/${id}`,
      providesTags: ["Simulation"],
    }),

    // POST /api/digital-twin/compare
    compareSimulations: builder.mutation<any, { simulationIds: string[] }>({
      query: (body) => ({
        url: "/digital-twin/compare",
        method: "POST",
        body,
      }),
    }),

    // DELETE /api/digital-twin/simulation/:id
    deleteSimulation: builder.mutation<any, string>({
      query: (id) => ({
        url: `/digital-twin/simulation/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Simulation"],
    }),

    // ── Intelligence & Market (non-IoT) ──

    // GET /api/intelligence/commodities
    getCommodities: builder.query<any, void>({
      query: () => "/intelligence/commodities",
    }),

    // GET /api/intelligence/markets
    getMarkets: builder.query<any, void>({
      query: () => "/intelligence/markets",
    }),

    // POST /api/intelligence/forecast
    getPriceForecast: builder.mutation<any, PriceForecastRequest>({
      query: (body) => ({
        url: "/intelligence/forecast",
        method: "POST",
        body,
      }),
    }),

    // POST /api/intelligence/selling-decision
    getSellingDecision: builder.mutation<any, SellingDecisionRequest>({
      query: (body) => ({
        url: "/intelligence/selling-decision",
        method: "POST",
        body,
      }),
    }),

    // POST /api/intelligence/nearby-mandis
    getNearbyMandis: builder.mutation<any, NearbyMandisRequest>({
      query: (body) => ({
        url: "/intelligence/nearby-mandis",
        method: "POST",
        body,
      }),
    }),

    // ── AI Assistant ──

    // POST /api/assistant/query
    queryAssistant: builder.mutation<AssistantQueryResponse, AssistantQueryRequest>({
      query: (body) => ({
        url: "/assistant/query",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  // Farm
  useGetMyFarmQuery,
  useCreateFarmMutation,
  useUpdateFarmMutation,
  // Alerts
  useGetAlertsQuery,
  useMarkAlertReadMutation,
  useMarkAllAlertsReadMutation,
  // Digital Twin
  useRunSimulationMutation,
  useGetSimulationHistoryQuery,
  useGetSimulationByIdQuery,
  useCompareSimulationsMutation,
  useDeleteSimulationMutation,
  // Intelligence
  useGetCommoditiesQuery,
  useGetMarketsQuery,
  useGetPriceForecastMutation,
  useGetSellingDecisionMutation,
  useGetNearbyMandisMutation,
  // AI Assistant
  useQueryAssistantMutation,
} = terraVitalsApi;
