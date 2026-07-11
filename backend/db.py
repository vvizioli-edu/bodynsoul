import os
import json
import asyncpg

pool: asyncpg.Pool | None = None


async def get_pool() -> asyncpg.Pool:
    global pool
    if pool is None:
        dsn = os.environ["DATABASE_URL"]
        pool = await asyncpg.create_pool(dsn=dsn, min_size=1, max_size=5)
    return pool


def _json(value) -> str | None:
    if value is None:
        return None
    return json.dumps(value)


# ---------- activity_quiz_submissions ----------

async def create_activity_submission(
    email: str,
    activity_choice: str,
    available_time: str,
    mobility_option: str,
    normalized_activity_choice: str,
    normalized_available_time: str,
    normalized_mobility_option: str,
    starting_point: str,
    full_address: str | None,
    quiz_payload_json: dict,
) -> str:
    p = await get_pool()
    row = await p.fetchrow(
        """
        INSERT INTO activity_quiz_submissions (
            status, email, activity_choice, available_time, mobility_option,
            normalized_activity_choice, normalized_available_time, normalized_mobility_option,
            starting_point, full_address, quiz_payload_json
        )
        VALUES ('received', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
        RETURNING id
        """,
        email,
        activity_choice,
        available_time,
        mobility_option,
        normalized_activity_choice,
        normalized_available_time,
        normalized_mobility_option,
        starting_point,
        full_address,
        _json(quiz_payload_json),
    )
    return str(row["id"])


async def mark_activity_processing(submission_id: str, executed_prompt: str, llm_model: str) -> None:
    p = await get_pool()
    await p.execute(
        """
        UPDATE activity_quiz_submissions
        SET status = 'processing', executed_prompt = $2, llm_model = $3, updated_at = now()
        WHERE id = $1
        """,
        submission_id,
        executed_prompt,
        llm_model,
    )


async def complete_activity_submission(
    submission_id: str,
    llm_output_json: dict,
    recommendation_title: str,
    recommendation_text: str,
    destination_name: str,
    destination_address: str,
    google_maps_url: str,
    email_subject: str,
    email_body: str,
) -> None:
    p = await get_pool()
    await p.execute(
        """
        UPDATE activity_quiz_submissions
        SET status = 'completed',
            llm_output_json = $2::jsonb,
            recommendation_title = $3,
            recommendation_text = $4,
            destination_name = $5,
            destination_address = $6,
            google_maps_url = $7,
            email_subject = $8,
            email_body = $9,
            updated_at = now()
        WHERE id = $1
        """,
        submission_id,
        _json(llm_output_json),
        recommendation_title,
        recommendation_text,
        destination_name,
        destination_address,
        google_maps_url,
        email_subject,
        email_body,
    )


async def set_activity_email_status(submission_id: str, email_status: str, emailed: bool) -> None:
    p = await get_pool()
    if emailed:
        await p.execute(
            "UPDATE activity_quiz_submissions SET email_status = $2, emailed_at = now(), updated_at = now() WHERE id = $1",
            submission_id,
            email_status,
        )
    else:
        await p.execute(
            "UPDATE activity_quiz_submissions SET email_status = $2, updated_at = now() WHERE id = $1",
            submission_id,
            email_status,
        )


async def fail_activity_submission(submission_id: str, error: str) -> None:
    p = await get_pool()
    await p.execute(
        "UPDATE activity_quiz_submissions SET status = 'failed', processing_error = $2, updated_at = now() WHERE id = $1",
        submission_id,
        error,
    )


# ---------- contact_messages ----------

async def create_contact_message(
    full_name: str,
    email: str,
    message: str,
    message_payload_json: dict,
) -> str:
    p = await get_pool()
    row = await p.fetchrow(
        """
        INSERT INTO contact_messages (status, full_name, email, message, message_payload_json)
        VALUES ('received', $1, $2, $3, $4::jsonb)
        RETURNING id
        """,
        full_name,
        email,
        message,
        _json(message_payload_json),
    )
    return str(row["id"])


async def mark_contact_processing(message_id: str, executed_prompt: str, llm_model: str) -> None:
    p = await get_pool()
    await p.execute(
        """
        UPDATE contact_messages
        SET status = 'processing', executed_prompt = $2, llm_model = $3, updated_at = now()
        WHERE id = $1
        """,
        message_id,
        executed_prompt,
        llm_model,
    )


async def complete_contact_message(
    message_id: str,
    first_name: str,
    message_category: str,
    confidence: str | None,
    llm_output_json: dict,
    drafted_answer: str,
    email_subject: str,
    email_body: str,
) -> None:
    p = await get_pool()
    await p.execute(
        """
        UPDATE contact_messages
        SET status = 'completed',
            first_name = $2,
            message_category = $3,
            confidence = $4,
            llm_output_json = $5::jsonb,
            drafted_answer = $6,
            email_subject = $7,
            email_body = $8,
            updated_at = now()
        WHERE id = $1
        """,
        message_id,
        first_name,
        message_category,
        confidence,
        _json(llm_output_json),
        drafted_answer,
        email_subject,
        email_body,
    )


async def set_contact_email_status(message_id: str, email_status: str, emailed: bool) -> None:
    p = await get_pool()
    if emailed:
        await p.execute(
            "UPDATE contact_messages SET email_status = $2, emailed_at = now(), updated_at = now() WHERE id = $1",
            message_id,
            email_status,
        )
    else:
        await p.execute(
            "UPDATE contact_messages SET email_status = $2, updated_at = now() WHERE id = $1",
            message_id,
            email_status,
        )


async def fail_contact_message(message_id: str, error: str) -> None:
    p = await get_pool()
    await p.execute(
        "UPDATE contact_messages SET status = 'failed', processing_error = $2, updated_at = now() WHERE id = $1",
        message_id,
        error,
    )
