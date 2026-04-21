/**
 * IoT Integration API
 * RTK Query service for /api/iot-integration/* endpoints
 * Includes sensor data, analysis, and market intelligence
 */
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = "http://localhost:5000/api/iot-integration";

// Types
export interface SensorData {
  timestamp: string;
  node_id?: string;
  temperature_celsius: number;
  humidity_percent: number;
  soil_moisture_percent: number;
  npk?: {
    nitrogen_mg_kg: number;
    phosphorus_mg_kg: number;
    potassium_mg_kg: number;
  };
  ph: number;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  status?: string;
}

export interface HardwareStatus {
  available: boolean;
  health?: any;
  latest_data_age?: number;
  last_update?: string;
}

export interface YieldPredictionRequest {
  crop: string;
  region: string;
  language?: string;
}

export interface ClimateResilienceRequest {
  crop: string;
  region: string;
  season: string;
  areaHectares: number;
  irrigationAvailable: boolean;
}

export interface ComprehensiveAnalysisRequest {
  crop: string;
  region: string;
  season?: string;
  area?: number;
  language?: string;
}

export interface PriceForecastRequest {
  commodity: string;
  market: string;
  days: number;
}

export interface SellingDecisionRequest {
  commodity: string;
  market: string;
  current_price: number;
  quantity_kg: number;
}

export interface NearbyMandisRequest {
  commodity: string;
  radiusKm: number;
}

export const iotIntegrationApi = createApi({
  reducerPath: "iotIntegrationApi",
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: ["SensorData", "HardwareStatus", "Analysis"],
  endpoints: (builder) => ({
    // GET /hardware/status
    getHardwareStatus: builder.query<
      { success: boolean; hardware: HardwareStatus },
      void
    >({
      query: () => "/hardware/status",
      providesTags: ["HardwareStatus"],
    }),

    // GET /sensor-data/latest
    getLatestSensorData: builder.query<
      { success: boolean; source: string; data: SensorData },
      void
    >({
      query: () => "/sensor-data/latest",
      providesTags: ["SensorData"],
    }),

    // POST /analysis/yield-prediction
    getYieldPrediction: builder.mutation<any, YieldPredictionRequest>({
      query: (body) => ({
        url: "/analysis/yield-prediction",
        method: "POST",
        body,
      }),
    }),

    // POST /analysis/climate-resilience
    getClimateResilience: builder.mutation<any, ClimateResilienceRequest>({
      query: (body) => ({
        url: "/analysis/climate-resilience",
        method: "POST",
        body,
      }),
    }),

    // POST /analysis/comprehensive
    getComprehensiveAnalysis: builder.mutation<any, ComprehensiveAnalysisRequest>({
      query: (body) => ({
        url: "/analysis/comprehensive",
        method: "POST",
        body,
      }),
    }),

    // POST /intelligence/price-forecast
    getPriceForecast: builder.mutation<any, PriceForecastRequest>({
      query: (body) => ({
        url: "/intelligence/price-forecast",
        method: "POST",
        body,
      }),
    }),

    // POST /intelligence/selling-decision
    getSellingDecision: builder.mutation<any, SellingDecisionRequest>({
      query: (body) => ({
        url: "/intelligence/selling-decision",
        method: "POST",
        body,
      }),
    }),

    // POST /intelligence/nearby-mandis
    getNearbyMandis: builder.mutation<any, NearbyMandisRequest>({
      query: (body) => ({
        url: "/intelligence/nearby-mandis",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetHardwareStatusQuery,
  useGetLatestSensorDataQuery,
  useGetYieldPredictionMutation,
  useGetClimateResilienceMutation,
  useGetComprehensiveAnalysisMutation,
  useGetPriceForecastMutation,
  useGetSellingDecisionMutation,
  useGetNearbyMandisMutation,
} = iotIntegrationApi;
