export const openApiEndpoints = [
  { id: "create-charge", method: "POST", path: "/api/v1/charges", title: "Create a charge", description: "Saat ini mengembalikan 503 sampai payment provider nyata dikonfigurasi.", auth: true, body: ["amount", "currency", "method", "customer_id", "metadata"] },
  { id: "list-charges", method: "GET", path: "/api/v1/charges", title: "List charges", description: "Mengambil daftar charge dengan cursor pagination.", auth: true, query: ["limit", "starting_after", "status"] },
  { id: "get-charge", method: "GET", path: "/api/v1/charges/{id}", title: "Retrieve a charge", description: "Mengambil detail charge berdasarkan ID.", auth: true, params: ["id"] },
  { id: "create-refund", method: "POST", path: "/api/v1/refunds", title: "Create a refund", description: "Saat ini mengembalikan 503 sampai integrasi refund provider diverifikasi.", auth: true, body: ["charge_id", "amount", "reason"] },
  { id: "list-customers", method: "GET", path: "/api/v1/customers", title: "List customers", description: "Mengambil customer pada workspace.", auth: true },
  { id: "create-customer", method: "POST", path: "/api/v1/customers", title: "Create a customer", description: "Mendaftarkan customer baru.", auth: true, body: ["email", "name", "phone", "metadata"] },
  { id: "test-webhook", method: "POST", path: "/api/webhooks/test", title: "Test webhook", description: "Mengirim event uji ke endpoint webhook terdaftar.", auth: true, body: ["endpoint_id", "event_type"] },
  { id: "health", method: "GET", path: "/api/health", title: "Health check", description: "Memeriksa koneksi aplikasi ke database.", auth: false },
] as const;

export type OpenApiEndpoint = (typeof openApiEndpoints)[number];
