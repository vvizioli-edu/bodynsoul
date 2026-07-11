export interface ActivityQuizPayload {
  email: string
  activity_choice: string
  available_time: string
  mobility_option: string
  latitude?: number | null
  longitude?: number | null
}

export interface ActivityRecommendation {
  status: string
  recommendation_title: string
  recommendation_text: string
  destination_name: string | null
  destination_address: string | null
  google_maps_url: string | null
  email_status: string
}

export interface ContactPayload {
  full_name: string
  email: string
  message: string
}

export interface ContactResult {
  status: string
  first_name: string | null
  message_category: string | null
  drafted_answer: string
  email_status: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError("We couldn't reach the server. Please check your connection and try again.")
  }

  if (!res.ok) {
    let detail = "Something went wrong on our side. Please try again in a moment."
    try {
      const data = await res.json()
      if (typeof data?.detail === "string") detail = data.detail
    } catch {
      /* keep default */
    }
    throw new ApiError(detail, res.status)
  }

  return (await res.json()) as T
}

export function submitActivityQuiz(payload: ActivityQuizPayload) {
  return postJson<ActivityRecommendation>("/api/activity-recommendation", payload)
}

export function submitContact(payload: ContactPayload) {
  return postJson<ContactResult>("/api/contact", payload)
}
