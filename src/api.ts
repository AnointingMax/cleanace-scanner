import axios, { AxiosError } from "axios";
import { showErrorToast } from "./lib/toast";
import { storeKeys } from "./lib/constants";

const api = axios.create({
	baseURL: import.meta.env.VITE_APP_CLEANACE_BASEURL,
});

api.interceptors.request.use((config) => {
	const { store, ...data } = config.data;
	config.data = { ...data, api_token: storeKeys[store]?.key };

	return config;
}, undefined);
api.interceptors.response.use(
	(rawResponse) => {
		const response = rawResponse.data;

		if (response.Success !== "True") throw new Error("Unable to process request");

		return response;
	},
	(error: AxiosError) => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const errorMessage = (error.response as any)?.data.error || (error.response as any)?.data.message || error.response;

		if (["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error.code!)) {
			showErrorToast("Network error", {
				description: "Please check your connection and try again",
				closeButton: true,
			});

			return Promise.reject(errorMessage);
		}

		showErrorToast(errorMessage || "Something went wrong", { closeButton: true });

		return Promise.reject(errorMessage);
	},
);

type APIResponse<T> = T & {
	Success: "True" | "False";
};

export type TOrder = {
	id: string;
	customerID: string;
	summary: string;
	deliveryDate: string;
	createdDate: string;
	pieces: string;
	notes: string;
};

export type TGarment = {
	barcodeID: string;
	color1: string;
	color2: string;
	notes: string;
	type: string;
	customerName: string;
};

export const getOrder = (data): Promise<APIResponse<{ Orders: TOrder[] }>> => api.post("/getOrders", data);

export const getOrderGarments = (data): Promise<APIResponse<{ garments: TGarment[] }>> => api.post("/getGarments", data);

export const getCustomer = (data): Promise<APIResponse<{ Name: string; Email: string }>> => api.post("/getCustomer", data);
