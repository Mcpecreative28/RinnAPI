"use client";

import { useState } from "react";

const examples = {
  curl: `curl -X POST https://api.rinnapi.id/api/v1/charges \\\n  -H "Authorization: Bearer sk_test_..." \\\n  -H "Idempotency-Key: order_123" \\\n  -H "Content-Type: application/json" \\\n  -d '{"amount":125000,"currency":"IDR","method":"qris"}'`,
  node: `const response = await fetch("https://api.rinnapi.id/api/v1/charges", {\n  method: "POST",\n  headers: {\n    Authorization: "Bearer sk_test_...",\n    "Idempotency-Key": "order_123",\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({ amount: 125000, currency: "IDR", method: "qris" })\n});\nconst result = await response.json();`,
  python: `import requests\n\nresponse = requests.post(\n    "https://api.rinnapi.id/api/v1/charges",\n    headers={\n        "Authorization": "Bearer sk_test_...",\n        "Idempotency-Key": "order_123",\n    },\n    json={"amount": 125000, "currency": "IDR", "method": "qris"},\n)\nprint(response.json())`,
  php: `$response = Http::withToken("sk_test_...")\n    ->withHeaders(["Idempotency-Key" => "order_123"])\n    ->post("https://api.rinnapi.id/api/v1/charges", [\n        "amount" => 125000,\n        "currency" => "IDR",\n        "method" => "qris",\n    ]);\n\necho $response->json();`
};

export function QuickstartTabs() {
  const [active, setActive] = useState<keyof typeof examples>("curl");
  return <div className="quickstart-code"><div className="quickstart-tabs" role="tablist" aria-label="Bahasa contoh API">{(Object.keys(examples) as (keyof typeof examples)[]).map(key=><button key={key} role="tab" aria-selected={active===key} className={active===key?"active":""} onClick={()=>setActive(key)}>{key === "node" ? "Node.js" : key === "python" ? "Python" : key === "php" ? "PHP" : "cURL"}</button>)}</div><pre><code>{examples[active]}</code></pre></div>;
}
