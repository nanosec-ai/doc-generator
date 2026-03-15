import re
import csv
import io
from datetime import date, datetime
from typing import Optional


def validate_email(email: str) -> bool:
    """Check whether a string is a valid email address."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not isinstance(email, str):
        raise TypeError(f"Expected str, got {type(email).__name__}")
    return bool(re.match(pattern, email))


def format_phone_number(phone: str, country_code: str = "1") -> str:
    digits = re.sub(r'\D', '', phone)
    if len(digits) == 10:
        return f"+{country_code} ({digits[:3]}) {digits[3:6]}-{digits[6:]}"
    elif len(digits) == 11 and digits[0] == country_code:
        digits = digits[1:]
        return f"+{country_code} ({digits[:3]}) {digits[3:6]}-{digits[6:]}"
    else:
        raise ValueError(f"Invalid phone number: expected 10 digits, got {len(digits)}")


def calculate_age(birth_date: date, reference_date: Optional[date] = None) -> int:
    if reference_date is None:
        reference_date = date.today()
    if birth_date > reference_date:
        raise ValueError("Birth date cannot be in the future")
    age = reference_date.year - birth_date.year
    if (reference_date.month, reference_date.day) < (birth_date.month, birth_date.day):
        age -= 1
    return age


def parse_csv_row(raw: str, delimiter: str = ",", has_header: bool = False) -> list[dict[str, str]] | list[list[str]]:
    reader = csv.reader(io.StringIO(raw), delimiter=delimiter)
    rows = list(reader)
    if not rows:
        return []
    if has_header:
        header = rows[0]
        return [dict(zip(header, row)) for row in rows[1:]]
    return rows
