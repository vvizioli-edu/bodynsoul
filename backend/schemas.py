"""Pydantic request/response models. These also generate the Swagger schema."""

from pydantic import BaseModel, EmailStr, Field


# ---------- Activity quiz ----------

class ActivityQuizRequest(BaseModel):
    activity_choice: str = Field(..., description="Raw activity label selected in the quiz", examples=["Walk to energyze"])
    available_time: str = Field(..., description="Raw time label selected in the quiz", examples=["30 min - Body Activation"])
    mobility_option: str = Field(..., description="Raw mobility label selected in the quiz", examples=["Walking"])
    email: EmailStr = Field(..., description="User email to send the recommendation to")
    latitude: float | None = Field(None, description="User latitude captured from the browser (starting point)", examples=[41.9028])
    longitude: float | None = Field(None, description="User longitude captured from the browser (starting point)", examples=[14.35])


class ActivityRecommendation(BaseModel):
    activity_name: str = ""
    origin: str = ""
    destination: str = ""
    approx_distance: str = ""
    approx_travel_time: str = ""
    travel_mode: str = ""
    google_maps_url: str = ""
    step_by_step_plan: list[str] = []


class ActivityQuizResponse(BaseModel):
    id: str
    status: str
    email_sent: bool
    message: str = "Congratulations. Your personalized outdoor plan will be sent to your email."
    recommendation: ActivityRecommendation | None = None


# ---------- Contact form ----------

class ContactRequest(BaseModel):
    full_name: str = Field(..., min_length=1, description="User full name")
    email: EmailStr = Field(..., description="User email to send the reply to")
    message: str = Field(..., min_length=1, description="User message text")


class ContactResponse(BaseModel):
    id: str
    status: str
    email_sent: bool
    message: str = "Thanks, we will send you the answer to your email."
    classification: str | None = None
