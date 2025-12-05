export interface StructuredAskRequest {
    question: string;
}

export interface StructuredAskResponse {
    answer: string;
    sql: string;
    columns: string[];
    rows: (string | number | null)[][];
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export async function askStructured(
    question: string,
): Promise<StructuredAskResponse> {
    const resp = await fetch(`${API_BASE_URL}/ask/structured`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
    });

    if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(
            `API error: ${resp.status} ${resp.statusText}${
                text ? ` – ${text}` : ""
            }`,
        );
    }

    return resp.json();
}
