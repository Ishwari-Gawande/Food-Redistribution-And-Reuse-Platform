
// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:8080/food/api",
//   headers: {
//     "Content-Type": "application/json"
//   }
// });

// // ======================================================
// // JWT INTERCEPTOR
// // ======================================================

// api.interceptors.request.use(
//   (config) => {

//     const token = localStorage.getItem("token");

//     // Authentication APIs should not send old JWT
//     const isAuthRequest =
//       config.url?.includes("/auth/login") ||
//       config.url?.includes("/auth/register") ||
//       config.url?.includes("/auth/verify-otp") ||
//       config.url?.includes("/auth/resend-otp") ||
//       config.url?.includes("/auth/forgot-password") ||
//       config.url?.includes("/auth/reset-password");

//     if (token && !isAuthRequest) {

//       config.headers.Authorization =
//         `Bearer ${token}`;

//       console.log(
//         "JWT attached to request:",
//         config.method?.toUpperCase(),
//         config.url
//       );

//     } else {

//       console.log(
//         "No JWT attached:",
//         config.method?.toUpperCase(),
//         config.url
//       );

//     }

//     return config;
//   },

//   (error) => {
//     return Promise.reject(error);
//   }
// );

// // ======================================================
// // RESPONSE INTERCEPTOR
// // ======================================================

// api.interceptors.response.use(

//   (response) => {
//     return response;
//   },

//   (error) => {

//     console.error(
//       "API ERROR:",
//       error.config?.method?.toUpperCase(),
//       error.config?.url
//     );

//     console.error(
//       "STATUS:",
//       error.response?.status
//     );

//     console.error(
//       "RESPONSE:",
//       error.response?.data
//     );

//     if (error.response?.status === 401) {

//       console.error(
//         "JWT authentication failed."
//       );

//       // Do not automatically redirect during debugging.
//       // This allows us to see the actual backend error.
//     }

//     if (error.response?.status === 403) {

//       console.error(
//         "403 FORBIDDEN - Check JWT role / Spring Security configuration."
//       );

//     }

//     return Promise.reject(error);
//   }
// );

// export default api;


import axios from "axios";

// ======================================================
// API BASE URL
// ======================================================

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/food/api";

const api = axios.create({
    baseURL: API_BASE_URL,

    headers: {
        "Content-Type": "application/json"
    },

    timeout: 30000
});

// ======================================================
// AUTHENTICATION ENDPOINT CHECK
// ======================================================

const isAuthRequest = (url = "") => {

    const authEndpoints = [
        "/auth/login",
        "/auth/register",
        "/auth/verify-otp",
        "/auth/resend-otp",
        "/auth/forgot-password",
        "/auth/reset-password"
    ];

    const requestPath = url.split("?")[0];

    return authEndpoints.some(endpoint =>
        requestPath.endsWith(endpoint)
    );
};

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

api.interceptors.request.use(

    (config) => {

        const token = localStorage.getItem("token");

        // Do not attach an old token to authentication requests
        if (token && !isAuthRequest(config.url)) {

            config.headers.Authorization =
                `Bearer ${token}`;

        } else {

            delete config.headers.Authorization;

        }

        return config;
    },

    (error) => {

        return Promise.reject(error);

    }
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

api.interceptors.response.use(

    (response) => {

        return response;

    },

    (error) => {

        const status = error.response?.status;

        // Handle unauthorized requests
        if (status === 401) {

            // Do not automatically remove the token here.
            // The application can decide whether to log out
            // or ask the user to authenticate again.

            console.warn(
                "Unauthorized API request."
            );

        }

        // Handle forbidden requests
        if (status === 403) {

            console.warn(
                "Access denied. Check user permissions."
            );

        }

        // Handle server errors
        if (status >= 500) {

            console.error(
                "Server error occurred."
            );

        }

        return Promise.reject(error);

    }
);

export default api;
