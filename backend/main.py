import fastapi
import fastapi.middleware.cors

import db
import llm
import prompts
import helpers
import geocode
import email_sender
from schemas import (
    ActivityQuizRequest,
    ActivityQuizResponse,
    ActivityRecommendation,
    ContactRequest,
    ContactResponse,
)

app = fastapi.FastAPI(
    title="Body and Soul Lab API",
    description=(
        "Backend for the Body and Soul Lab outdoor activity recommender. "
        "Handles the activity quiz agent and the customer contact agent: "
        "input capture, LLM prompt execution, structured output, and email delivery."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    fastapi.middleware.cors.CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["system"])
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/activity-recommendation", response_model=ActivityQuizResponse, tags=["activity"])
async def activity_recommendation(payload: ActivityQuizRequest) -> ActivityQuizResponse:
    """Run the outdoor activity recommender agent end-to-end.

    Saves the quiz submission, executes the activity prompt against the LLM,
    stores the structured recommendation and Google Maps link, composes and
    (if configured) sends the recommendation email.
    """
    email = str(payload.email)
    # starting_point keeps the raw browser geolocation ("lat,lng").
    # full_address keeps the reverse-geocoded plain-text address
    # (street/number/zipcode/city/country). The readable address is preferred as
    # the origin passed to the LLM/Maps; we fall back to coordinates, then to the
    # alpha location when the user did not share their location.
    if payload.latitude is not None and payload.longitude is not None:
        starting_point = f"{payload.latitude},{payload.longitude}"
        full_address = await geocode.reverse_geocode(payload.latitude, payload.longitude)
        origin_point = full_address or starting_point
    else:
        starting_point = prompts.FALLBACK_STARTING_POINT
        full_address = prompts.FALLBACK_STARTING_POINT
        origin_point = prompts.FALLBACK_STARTING_POINT

    submission_id = await db.create_activity_submission(
        email=email,
        activity_choice=payload.activity_choice,
        available_time=payload.available_time,
        mobility_option=payload.mobility_option,
        normalized_activity_choice=helpers.normalize_activity(payload.activity_choice),
        normalized_available_time=helpers.normalize_time(payload.available_time),
        normalized_mobility_option=helpers.normalize_mobility(payload.mobility_option),
        starting_point=starting_point,
        full_address=full_address,
        quiz_payload_json=payload.model_dump(),
    )

    try:
        executed_prompt = prompts.build_activity_prompt(
            activity_choice=payload.activity_choice,
            available_time=payload.available_time,
            mobility_option=payload.mobility_option,
            email=email,
            origin=origin_point,
        )
        model = llm.get_model()
        await db.mark_activity_processing(submission_id, executed_prompt, model)

        output = await llm.run_json_prompt(executed_prompt, model)

        rec = ActivityRecommendation(**{k: output.get(k) for k in ActivityRecommendation.model_fields if output.get(k) is not None})

        # Ensure travel mode + maps URL are always present (server-side fallback).
        travel_mode = rec.travel_mode or helpers.travel_mode_for(payload.mobility_option)
        rec.travel_mode = travel_mode
        origin = rec.origin or origin_point
        rec.origin = origin
        if not rec.google_maps_url and rec.destination:
            rec.google_maps_url = helpers.build_maps_url(origin, rec.destination, travel_mode)

        recommendation_title = rec.activity_name or "Your outdoor plan"
        plan_lines = "\n".join(f"{i+1}. {step}" for i, step in enumerate(rec.step_by_step_plan))
        recommendation_text = (
            f"{rec.activity_name}\n\n"
            f"Where to go: {rec.destination}\n"
            f"Distance: {rec.approx_distance}  |  Travel time: {rec.approx_travel_time}\n\n"
            f"Your plan:\n{plan_lines}"
        )

        email_subject = f"Your Body and Soul Lab plan: {recommendation_title}"
        email_body = (
            f"Hi,\n\nHere is your personalized outdoor plan.\n\n"
            f"{recommendation_text}\n\n"
            f"Directions: {rec.google_maps_url}\n\n"
            f"Your Soul Is Outside.\n— Body and Soul Lab"
        )

        await db.complete_activity_submission(
            submission_id=submission_id,
            llm_output_json=output,
            recommendation_title=recommendation_title,
            recommendation_text=recommendation_text,
            destination_name=rec.destination,
            destination_address=rec.destination,
            google_maps_url=rec.google_maps_url,
            email_subject=email_subject,
            email_body=email_body,
        )

        email_sent = False
        try:
            email_sent = email_sender.send_email(email, email_subject, email_body)
            await db.set_activity_email_status(submission_id, "sent" if email_sent else "queued", email_sent)
        except Exception:
            await db.set_activity_email_status(submission_id, "failed", False)

        return ActivityQuizResponse(
            id=submission_id,
            status="completed",
            email_sent=email_sent,
            recommendation=rec,
        )

    except Exception as exc:
        await db.fail_activity_submission(submission_id, str(exc))
        raise fastapi.HTTPException(status_code=502, detail="Could not generate your recommendation. Please try again.")


@app.post("/api/contact", response_model=ContactResponse, tags=["contact"])
async def contact(payload: ContactRequest) -> ContactResponse:
    """Run the customer contact agent end-to-end.

    Saves the message, classifies it and drafts a reply via the LLM, stores the
    structured output, composes and (if configured) sends the reply email.
    """
    email = str(payload.email)
    message_id = await db.create_contact_message(
        full_name=payload.full_name,
        email=email,
        message=payload.message,
        message_payload_json=payload.model_dump(),
    )

    try:
        executed_prompt = prompts.build_contact_prompt(payload.full_name, email, payload.message)
        model = llm.get_model()
        await db.mark_contact_processing(message_id, executed_prompt, model)

        output = await llm.run_json_prompt(executed_prompt, model)

        classification = str(output.get("classification", "other")).strip()
        drafted_answer = str(output.get("drafted_answer", "")).strip()
        first_name = helpers.first_name_from(payload.full_name)

        email_subject = "Re: your message to Body and Soul Lab"
        email_body = drafted_answer

        await db.complete_contact_message(
            message_id=message_id,
            first_name=first_name,
            message_category=classification,
            confidence=None,
            llm_output_json=output,
            drafted_answer=drafted_answer,
            email_subject=email_subject,
            email_body=email_body,
        )

        email_sent = False
        try:
            email_sent = email_sender.send_email(email, email_subject, email_body)
            await db.set_contact_email_status(message_id, "sent" if email_sent else "queued", email_sent)
        except Exception:
            await db.set_contact_email_status(message_id, "failed", False)

        return ContactResponse(
            id=message_id,
            status="completed",
            email_sent=email_sent,
            classification=classification,
        )

    except Exception as exc:
        await db.fail_contact_message(message_id, str(exc))
        raise fastapi.HTTPException(status_code=502, detail="Could not process your message. Please try again.")
